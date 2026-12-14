package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/ratelimit"
)

func TestStatsShape(t *testing.T) {
	h, _ := newTestServer(t)
	rr := do(h, "GET", "/v1/stats")
	if rr.Code != 200 {
		t.Fatalf("status=%d", rr.Code)
	}
	var m map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &m); err != nil {
		t.Fatal(err)
	}
	for _, k := range []string{"uptimeSeconds", "rssBytes", "p95Ms", "requests24h", "projects"} {
		if _, ok := m[k]; !ok {
			t.Errorf("missing key %q in %v", k, m)
		}
	}
	if m["projects"].(float64) != 1 {
		t.Errorf("projects=%v", m["projects"])
	}
	if uptime := m["uptimeSeconds"].(float64); uptime != 3600 {
		t.Errorf("uptimeSeconds=%v want 3600", uptime)
	}
	for k := range m {
		if lk := strings.ToLower(k); strings.Contains(lk, "email") || lk == "ip" || lk == "visitor" {
			t.Errorf("stats exposes %q", k)
		}
	}
}

func TestMiddlewareRecovers(t *testing.T) {
	d, st := testDeps(t, &fakeMailer{})
	s := server{Deps: d, limiter: ratelimit.New(60)}
	h := s.wrap(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { panic("boom") }))
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, httptest.NewRequest("GET", "/x", nil))
	if rr.Code != 500 || !strings.Contains(rr.Body.String(), `"internal"`) {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	if rr.Header().Get("X-Request-Id") == "" {
		t.Error("missing X-Request-Id")
	}
	n, _ := st.CountSince(context.Background(), "error", time.Date(2026, 12, 14, 0, 0, 0, 0, time.UTC))
	if n != 1 {
		t.Fatalf("error events=%d, want 1", n)
	}
}

func TestHealthzNotCounted(t *testing.T) {
	h, _ := newTestServer(t)
	do(h, "GET", "/healthz")
	do(h, "GET", "/v1/projects")
	var m map[string]any
	json.Unmarshal(do(h, "GET", "/v1/stats").Body.Bytes(), &m)
	if m["requests24h"].(float64) != 1 {
		t.Fatalf("requests24h=%v, want 1 (healthz excluded, stats itself recorded after the response)", m["requests24h"])
	}
}
