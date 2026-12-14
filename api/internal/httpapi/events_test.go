package httpapi

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func postEvent(h http.Handler, ip, b string) *httptest.ResponseRecorder {
	req := httptest.NewRequest("POST", "/v1/events", strings.NewReader(b))
	req.Header.Set("Content-Type", "text/plain;charset=UTF-8") // what sendBeacon sends
	req.Header.Set("Origin", "https://neuro.io.vn")
	req.Header.Set("CF-Connecting-IP", ip)
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

func TestEventsAccepts(t *testing.T) {
	h, st := newTestServer(t)
	rr := postEvent(h, "203.0.113.7", `{"type":"page_view","path":"/"}`)
	if rr.Code != 204 {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	n, _ := st.CountSince(context.Background(), "page_view", time.Date(2026, 12, 14, 11, 0, 0, 0, time.UTC))
	if n != 1 {
		t.Fatalf("page_view count=%d", n)
	}
	var vh string
	st.DB().QueryRow("SELECT visitor_hash FROM events").Scan(&vh)
	if vh == "" || strings.Contains(vh, "203.0.113.7") {
		t.Fatalf("visitor_hash=%q", vh)
	}
}

func TestEventsRejectsType(t *testing.T) {
	h, _ := newTestServer(t)
	if rr := postEvent(h, "1.1.1.1", `{"type":"admin_action","path":"/"}`); rr.Code != 400 {
		t.Fatalf("admin_action status=%d", rr.Code)
	}
	if rr := postEvent(h, "1.1.1.1", `{"type":"page_view","path":"`+strings.Repeat("a", 513)+`"}`); rr.Code != 400 {
		t.Fatalf("long path status=%d", rr.Code)
	}
	if rr := postEvent(h, "1.1.1.1", "not json"); rr.Code != 400 {
		t.Fatalf("bad json status=%d", rr.Code)
	}
}

func TestEventsCORS(t *testing.T) {
	h, _ := newTestServer(t)
	pre := func(origin string) *httptest.ResponseRecorder {
		req := httptest.NewRequest("OPTIONS", "/v1/events", nil)
		req.Header.Set("Origin", origin)
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)
		return rr
	}
	ok := pre("https://neuro.io.vn")
	if ok.Code != 204 || ok.Header().Get("Access-Control-Allow-Origin") != "https://neuro.io.vn" {
		t.Fatalf("allowed origin: %d %v", ok.Code, ok.Header())
	}
	bad := pre("https://evil.example")
	if bad.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("evil origin got CORS header: %v", bad.Header())
	}
}

func TestEventsRateLimited(t *testing.T) {
	h, _ := newTestServer(t)
	for i := 0; i < 60; i++ {
		if rr := postEvent(h, "198.51.100.9", `{"type":"page_view","path":"/"}`); rr.Code != 204 {
			t.Fatalf("request %d status=%d", i+1, rr.Code)
		}
	}
	if rr := postEvent(h, "198.51.100.9", `{"type":"page_view","path":"/"}`); rr.Code != 429 {
		t.Fatalf("61st status=%d, want 429", rr.Code)
	}
	if rr := postEvent(h, "198.51.100.10", `{"type":"page_view","path":"/"}`); rr.Code != 204 {
		t.Fatalf("other IP status=%d", rr.Code)
	}
}
