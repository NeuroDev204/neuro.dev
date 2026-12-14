package httpapi

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

type statusWriter struct {
	http.ResponseWriter
	status int
	wrote  bool
}

// Unwrap lets http.NewResponseController reach Flush on the real writer (SSE).
func (w *statusWriter) Unwrap() http.ResponseWriter { return w.ResponseWriter }

func (w *statusWriter) WriteHeader(code int) {
	if !w.wrote {
		w.status, w.wrote = code, true
	}
	w.ResponseWriter.WriteHeader(code)
}

func (w *statusWriter) Write(b []byte) (int, error) {
	if !w.wrote {
		w.status, w.wrote = http.StatusOK, true
	}
	return w.ResponseWriter.Write(b)
}

func requestID() string {
	b := make([]byte, 8)
	rand.Read(b)
	return hex.EncodeToString(b)
}

// wrap applies request id, panic recovery, one log line per request, and latency metrics.
func (d server) wrap(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		id := requestID()
		w.Header().Set("X-Request-Id", id)
		sw := &statusWriter{ResponseWriter: w, status: http.StatusOK}
		defer func() {
			if rec := recover(); rec != nil {
				meta, _ := json.Marshal(map[string]string{"panic": fmt.Sprint(rec), "req_id": id})
				d.record(r.Context(), store.Event{Type: "error", Path: r.URL.Path, Meta: string(meta), CreatedAt: d.Now()})
				d.Log.Error("panic", "req_id", id, "panic", fmt.Sprint(rec))
				if !sw.wrote {
					writeErr(sw, http.StatusInternalServerError, "internal")
				}
			}
			dur := time.Since(start)
			d.Log.Info("request", "method", r.Method, "path", r.URL.Path, "status", sw.status,
				"dur_ms", float64(dur.Microseconds())/1000, "req_id", id)
			// healthz is noise and the SSE stream lives for minutes: neither belongs in latency numbers.
			if d.Metrics != nil && r.URL.Path != "/healthz" && r.URL.Path != "/admin/v1/stream" {
				d.Metrics.Observe(dur, d.Now())
			}
		}()
		next.ServeHTTP(sw, r)
	})
}
