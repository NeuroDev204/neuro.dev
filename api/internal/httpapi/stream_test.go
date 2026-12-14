package httpapi

import (
	"bufio"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/realtime"
)

type sseClient struct {
	resp   *http.Response
	events chan [2]string // {event name, data}
}

func openStream(t *testing.T, base string) *sseClient {
	t.Helper()
	resp, err := http.Get(base + "/admin/v1/stream")
	if err != nil {
		t.Fatal(err)
	}
	c := &sseClient{resp: resp, events: make(chan [2]string, 64)}
	t.Cleanup(func() { resp.Body.Close() })
	go func() {
		sc := bufio.NewScanner(resp.Body)
		var name string
		for sc.Scan() {
			line := sc.Text()
			switch {
			case strings.HasPrefix(line, "event: "):
				name = strings.TrimPrefix(line, "event: ")
			case strings.HasPrefix(line, "data: "):
				c.events <- [2]string{name, strings.TrimPrefix(line, "data: ")}
			}
		}
	}()
	return c
}

func (c *sseClient) next(t *testing.T, want string) string {
	t.Helper()
	deadline := time.After(2 * time.Second)
	for {
		select {
		case ev := <-c.events:
			if ev[0] == want {
				return ev[1]
			}
		case <-deadline:
			t.Fatalf("no %q event within 2s", want)
		}
	}
}

func waitClients(t *testing.T, h *realtime.Hub, want int) {
	t.Helper()
	for i := 0; i < 100; i++ {
		if h.Clients() == want {
			return
		}
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatalf("hub clients=%d, want %d", h.Clients(), want)
}

func TestStreamDeliversRecordedEvent(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	c := openStream(t, ts.URL)
	if ct := c.resp.Header.Get("Content-Type"); ct != "text/event-stream" {
		t.Fatalf("content-type=%q", ct)
	}
	if c.resp.Header.Get("X-Accel-Buffering") != "no" {
		t.Error("missing X-Accel-Buffering: no")
	}
	waitClients(t, d.Hub, 1)

	req, _ := http.NewRequest("POST", ts.URL+"/v1/events", strings.NewReader(`{"type":"page_view","path":"/"}`))
	req.Header.Set("Origin", "https://neuro.io.vn")
	if resp, err := http.DefaultClient.Do(req); err != nil || resp.StatusCode != 204 {
		t.Fatalf("post event: %v %v", resp, err)
	}
	data := c.next(t, "event")
	if !strings.Contains(data, `"type":"page_view"`) || strings.Contains(strings.ToLower(data), "visitor") {
		t.Fatalf("event data=%s", data)
	}
}

func TestStreamContactEvent(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	c := openStream(t, ts.URL)
	waitClients(t, d.Hub, 1)

	req, _ := http.NewRequest("POST", ts.URL+"/v1/contact", strings.NewReader(good()))
	req.Header.Set("X-Api-Key", "k")
	if resp, err := http.DefaultClient.Do(req); err != nil || resp.StatusCode != 201 {
		t.Fatalf("post contact: %v %v", resp, err)
	}
	data := c.next(t, "contact")
	if !strings.Contains(data, "Phạm Văn Sỹ") || strings.Contains(data, "sy@example.com") {
		t.Fatalf("contact data=%s (name yes, email no)", data)
	}
}

func TestStreamClientDisconnectReleasesSlot(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	c := openStream(t, ts.URL)
	waitClients(t, d.Hub, 1)
	c.resp.Body.Close()
	waitClients(t, d.Hub, 0)
}

func TestStreamFullReturns503(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	d.Hub = realtime.NewHub(1)
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	openStream(t, ts.URL)
	waitClients(t, d.Hub, 1)
	resp, err := http.Get(ts.URL + "/admin/v1/stream")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != 503 {
		t.Fatalf("status=%d, want 503", resp.StatusCode)
	}
}

func TestStreamRequiresAdmin(t *testing.T) {
	h, _ := accessServer(t)
	if rr := withJWT(h, "/admin/v1/stream", ""); rr.Code != 403 {
		t.Fatalf("status=%d", rr.Code)
	}
}

func TestStreamNotCountedInLatencyMetrics(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	c := openStream(t, ts.URL)
	waitClients(t, d.Hub, 1)
	c.resp.Body.Close()
	waitClients(t, d.Hub, 0)
	time.Sleep(100 * time.Millisecond) // let the middleware's deferred Observe run, if it is going to
	if n := d.Metrics.Count(d.Now()); n != 0 {
		t.Fatalf("a long-lived stream was counted as %d request(s); it would wreck p95", n)
	}
}

func TestStreamEndsWhenHubCloses(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	c := openStream(t, ts.URL)
	waitClients(t, d.Hub, 1)
	d.Hub.Close() // what graceful shutdown does
	done := make(chan struct{})
	go func() {
		bufio.NewReader(c.resp.Body).WriteTo(io.Discard)
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(2 * time.Second):
		t.Fatal("stream stayed open after the hub closed; Shutdown would hang")
	}
}
