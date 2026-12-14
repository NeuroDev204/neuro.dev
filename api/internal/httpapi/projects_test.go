package httpapi

import (
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/config"
	"github.com/NeuroDev204/neuro.dev/api/internal/metrics"
	"github.com/NeuroDev204/neuro.dev/api/internal/realtime"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func newTestServer(t *testing.T) (http.Handler, *store.Store) {
	t.Helper()
	h, st, _ := newServer(t, &fakeMailer{})
	return h, st
}

func testDeps(t *testing.T, m *fakeMailer) (Deps, *store.Store) {
	t.Helper()
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { st.Close() })
	now := func() time.Time { return time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC) }
	return Deps{
		Store:   st,
		Mailer:  m,
		Metrics: metrics.New(now().Add(-time.Hour)),
		Hub:     realtime.NewHub(10),
		Cfg: config.Config{APIKey: "k", HashSecret: "s", AllowedOrigin: "https://neuro.io.vn",
			AuthMode: "dev", AdminOrigin: "https://admin.neuro.io.vn", AdminEmail: "me@x.io", TZ: time.FixedZone("ICT", 7*3600)},
		Log: slog.New(slog.NewTextHandler(io.Discard, nil)),
		Now: now,
	}, st
}

func newServer(t *testing.T, m *fakeMailer) (http.Handler, *store.Store, *fakeMailer) {
	t.Helper()
	d, st := testDeps(t, m)
	return New(d), st, m
}

func do(h http.Handler, method, path string) *httptest.ResponseRecorder {
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, httptest.NewRequest(method, "http://localhost"+path, nil))
	return rr
}

func TestProjectsJSON(t *testing.T) {
	h, _ := newTestServer(t)
	rr := do(h, "GET", "/v1/projects")
	if rr.Code != 200 {
		t.Fatalf("status=%d", rr.Code)
	}
	if cc := rr.Header().Get("Cache-Control"); cc != "public, s-maxage=60" {
		t.Errorf("cache-control=%q", cc)
	}
	var out []struct {
		Title struct {
			VI string `json:"vi"`
		} `json:"title"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &out); err != nil {
		t.Fatal(err)
	}
	if len(out) != 1 || out[0].Title.VI != "GreenTech Solution — website công ty điện mặt trời" {
		t.Fatalf("out=%+v", out)
	}
}

func TestProjectsFeaturedQuery(t *testing.T) {
	h, st := newTestServer(t)
	st.DB().Exec(`INSERT INTO projects(slug,status,featured,sort_order,title_en,title_vi,created_at,updated_at)
		VALUES('other','published',0,5,'o','o','2026-12-14T00:00:00Z','2026-12-14T00:00:00Z')`)
	var all, feat []map[string]any
	json.Unmarshal(do(h, "GET", "/v1/projects").Body.Bytes(), &all)
	json.Unmarshal(do(h, "GET", "/v1/projects?featured=1").Body.Bytes(), &feat)
	if len(all) != 2 || len(feat) != 1 {
		t.Fatalf("all=%d feat=%d", len(all), len(feat))
	}
}

func TestProjectBySlug(t *testing.T) {
	h, _ := newTestServer(t)
	if rr := do(h, "GET", "/v1/projects/greentech"); rr.Code != 200 {
		t.Fatalf("greentech status=%d", rr.Code)
	}
	rr := do(h, "GET", "/v1/projects/nope")
	if rr.Code != 404 || rr.Body.String() != "{\"error\":\"not_found\"}\n" {
		t.Fatalf("status=%d body=%q", rr.Code, rr.Body.String())
	}
}
