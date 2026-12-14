// Package realtime fans server-side events out to connected dashboard clients.
package realtime

import (
	"encoding/json"
	"sync"
)

type Message struct {
	Type string
	Data []byte // JSON
}

type client struct{ ch chan Message }

type Hub struct {
	mu      sync.Mutex
	max     int
	closed  bool
	clients map[*client]struct{}
}

func NewHub(maxClients int) *Hub {
	return &Hub{max: maxClients, clients: map[*client]struct{}{}}
}

// Subscribe registers a client. ok is false when the hub is full.
func (h *Hub) Subscribe() (ch <-chan Message, cancel func(), ok bool) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.closed || len(h.clients) >= h.max {
		return nil, func() {}, false
	}
	c := &client{ch: make(chan Message, 32)}
	h.clients[c] = struct{}{}
	var once sync.Once
	return c.ch, func() { once.Do(func() { h.drop(c) }) }, true
}

func (h *Hub) drop(c *client) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if _, ok := h.clients[c]; ok {
		delete(h.clients, c)
		close(c.ch)
	}
}

// Publish never blocks: a client whose buffer is full is disconnected.
func (h *Hub) Publish(typ string, v any) {
	data, err := json.Marshal(v)
	if err != nil {
		return
	}
	msg := Message{Type: typ, Data: data}
	h.mu.Lock()
	defer h.mu.Unlock()
	for c := range h.clients {
		select {
		case c.ch <- msg:
		default:
			delete(h.clients, c)
			close(c.ch)
		}
	}
}

// Close disconnects every client and refuses new ones. Graceful shutdown needs it:
// http.Server.Shutdown waits for open SSE handlers, which only end when their channel closes.
func (h *Hub) Close() {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.closed = true
	for c := range h.clients {
		delete(h.clients, c)
		close(c.ch)
	}
}

func (h *Hub) Clients() int {
	h.mu.Lock()
	defer h.mu.Unlock()
	return len(h.clients)
}
