package httpapi

import (
	"fmt"
	"net/http"
	"time"
)

func (d server) stream(w http.ResponseWriter, r *http.Request) {
	ch, cancel, ok := d.Hub.Subscribe()
	if !ok {
		writeErr(w, http.StatusServiceUnavailable, "too_many_streams")
		return
	}
	defer cancel()

	h := w.Header()
	h.Set("Content-Type", "text/event-stream")
	h.Set("Cache-Control", "no-cache")
	h.Set("X-Accel-Buffering", "no")
	w.WriteHeader(http.StatusOK)
	rc := http.NewResponseController(w)
	fmt.Fprint(w, "retry: 3000\n\n")
	rc.Flush()

	ping := time.NewTicker(15 * time.Second)
	defer ping.Stop()
	for {
		select {
		case <-r.Context().Done():
			return
		case m, open := <-ch:
			if !open {
				return
			}
			fmt.Fprintf(w, "event: %s\ndata: %s\n\n", m.Type, m.Data)
			rc.Flush()
		case <-ping.C:
			fmt.Fprint(w, ": ping\n\n")
			rc.Flush()
		}
	}
}
