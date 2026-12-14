package realtime

import (
	"encoding/json"
	"sync"
	"testing"
	"time"
)

func collect(ch <-chan Message, n *int, mu *sync.Mutex, types *[]string) {
	for m := range ch {
		mu.Lock()
		*n++
		*types = append(*types, m.Type)
		mu.Unlock()
	}
}

func TestPublishReachesAllSubscribersInOrder(t *testing.T) {
	h := NewHub(10)
	a, cancelA, _ := h.Subscribe()
	b, cancelB, _ := h.Subscribe()
	defer cancelA()
	defer cancelB()
	h.Publish("one", map[string]int{"n": 1})
	h.Publish("two", map[string]int{"n": 2})
	for _, ch := range []<-chan Message{a, b} {
		m1, m2 := <-ch, <-ch
		var d map[string]int
		json.Unmarshal(m1.Data, &d)
		if m1.Type != "one" || m2.Type != "two" || d["n"] != 1 {
			t.Fatalf("got %+v %+v", m1, m2)
		}
	}
}

func TestSlowSubscriberDroppedWithoutBlocking(t *testing.T) {
	h := NewHub(10)
	slow, _, _ := h.Subscribe() // never read
	fast, cancel, _ := h.Subscribe()
	defer cancel()
	var n int
	var mu sync.Mutex
	var types []string
	go collect(fast, &n, &mu, &types)

	start := time.Now()
	for batch := 1; batch <= 5; batch++ {
		for i := 0; i < 20; i++ {
			h.Publish("tick", i)
		}
		deadline := time.Now().Add(time.Second)
		for {
			mu.Lock()
			got := n
			mu.Unlock()
			if got >= batch*20 {
				break
			}
			if time.Now().After(deadline) {
				t.Fatalf("fast subscriber stuck at %d/%d", got, batch*20)
			}
			time.Sleep(time.Millisecond)
		}
	}
	if time.Since(start) > 2*time.Second {
		t.Fatal("publishing was slowed down by the slow subscriber")
	}
	closed := false
	for i := 0; i < 40 && !closed; i++ { // drain its small buffer; must end in a closed channel
		select {
		case _, ok := <-slow:
			closed = !ok
		default:
			t.Fatal("slow subscriber's channel neither has data nor is closed")
		}
	}
	if !closed {
		t.Fatal("slow subscriber was not dropped")
	}
	if h.Clients() != 1 {
		t.Fatalf("clients=%d, want 1", h.Clients())
	}
}

func TestMaxClients(t *testing.T) {
	h := NewHub(2)
	_, c1, ok1 := h.Subscribe()
	_, _, ok2 := h.Subscribe()
	_, _, ok3 := h.Subscribe()
	if !ok1 || !ok2 || ok3 {
		t.Fatalf("ok=%v %v %v", ok1, ok2, ok3)
	}
	c1()
	if _, _, ok := h.Subscribe(); !ok {
		t.Fatal("slot not released after cancel")
	}
}

func TestCancelTwice(t *testing.T) {
	h := NewHub(1)
	_, cancel, _ := h.Subscribe()
	cancel()
	cancel()
	if h.Clients() != 0 {
		t.Fatalf("clients=%d", h.Clients())
	}
}

func TestCloseDisconnectsEveryoneAndRefusesNewClients(t *testing.T) {
	h := NewHub(5)
	a, _, _ := h.Subscribe()
	b, _, _ := h.Subscribe()
	h.Close()
	for i, ch := range []<-chan Message{a, b} {
		select {
		case _, ok := <-ch:
			if ok {
				t.Errorf("client %d got a message after Close", i)
			}
		case <-time.After(time.Second):
			t.Errorf("client %d channel not closed", i)
		}
	}
	if _, _, ok := h.Subscribe(); ok {
		t.Error("Subscribe must be refused after Close")
	}
	h.Publish("x", 1) // must not panic
	h.Close()         // idempotent
}
