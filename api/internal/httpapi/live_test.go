package httpapi

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func TestOverviewYesterdayInTZ(t *testing.T) {
	h, st := newTestServer(t) // now = 2026-12-14 12:00 UTC = 19:00 ICT
	ctx := context.Background()
	st.InsertEvent(ctx, store.Event{Type: "page_view", Path: "/", CreatedAt: time.Date(2026, 12, 13, 16, 30, 0, 0, time.UTC)}) // 23:30 ICT on the 13th
	st.InsertEvent(ctx, store.Event{Type: "page_view", Path: "/", CreatedAt: time.Date(2026, 12, 13, 17, 30, 0, 0, time.UTC)}) // 00:30 ICT on the 14th
	st.InsertEvent(ctx, store.Event{Type: "page_view", Path: "/", CreatedAt: time.Date(2026, 12, 6, 12, 0, 0, 0, time.UTC)})   // 8 days ago
	var out struct {
		Today, Yesterday, Last7Days struct{ PageViews int }
	}
	rr := do(h, "GET", "/admin/v1/overview")
	json.Unmarshal(rr.Body.Bytes(), &out)
	if rr.Code != 200 || out.Today.PageViews != 1 || out.Yesterday.PageViews != 1 || out.Last7Days.PageViews != 2 {
		t.Fatalf("%d %s", rr.Code, rr.Body.String())
	}
}

func TestOverviewHasLiveAndSources(t *testing.T) {
	h, _ := newTestServer(t)
	post(h, "k", good())
	var out struct {
		System         map[string]any
		ContactSources map[string]int
	}
	rr := do(h, "GET", "/admin/v1/overview")
	json.Unmarshal(rr.Body.Bytes(), &out)
	_, hasOnline := out.System["onlineNow"]
	_, hasClients := out.System["sseClients"]
	db, _ := out.System["dbBytes"].(float64)
	if !hasOnline || !hasClients || db <= 0 || out.System["rssBytes"] == nil || len(out.ContactSources) != 3 || out.ContactSources["direct"] != 1 {
		t.Fatalf("%s", rr.Body.String())
	}
	if _, ok := out.ContactSources["formspree-import"]; !ok {
		t.Fatalf("missing formspree-import: %v", out.ContactSources)
	}
}

func TestProjectStatsZeroFilled(t *testing.T) {
	h, st := newTestServer(t)
	ctx := context.Background()
	st.DB().Exec(`INSERT INTO projects(slug,status,featured,sort_order,title_en,title_vi,created_at,updated_at)
		VALUES('draft-one','draft',0,5,'d','d','2026-12-14T00:00:00Z','2026-12-14T00:00:00Z')`)
	today := time.Date(2026, 12, 14, 11, 0, 0, 0, time.UTC)
	for _, p := range []string{"/projects/greentech", "/projects/greentech", "/projects/greentech?ref=x", "/projects/greentechx", "/"} {
		st.InsertEvent(ctx, store.Event{Type: "page_view", Path: p, CreatedAt: today})
	}
	st.InsertEvent(ctx, store.Event{Type: "page_view", Path: "/projects/greentech", CreatedAt: today.AddDate(0, 0, -1)})
	for i := 0; i < 2; i++ {
		st.InsertEvent(ctx, store.Event{Type: "project_click", Path: "/projects", Meta: `{"slug":"greentech","target":"site"}`, CreatedAt: today})
	}
	st.InsertEvent(ctx, store.Event{Type: "project_click", Path: "/projects", Meta: `{"slug":"greentech","target":"site"}`, CreatedAt: today.AddDate(0, 0, -30)})
	var out map[string]struct {
		Views  []int
		Clicks int
	}
	rr := do(h, "GET", "/admin/v1/projects/stats?days=7")
	json.Unmarshal(rr.Body.Bytes(), &out)
	g, dr := out["greentech"], out["draft-one"]
	if rr.Code != 200 || len(g.Views) != 7 || g.Views[5] != 1 || g.Views[6] != 3 || g.Clicks != 2 || len(dr.Views) != 7 || dr.Clicks != 0 {
		t.Fatalf("%d %s", rr.Code, rr.Body.String())
	}
	for _, q := range []string{"?days=0", "?days=91", "?days=x"} {
		if rr := do(h, "GET", "/admin/v1/projects/stats"+q); rr.Code != 400 {
			t.Errorf("%s: %d", q, rr.Code)
		}
	}
}

func TestStreamMetricsHasLiveFields(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	ts := httptest.NewServer(New(d))
	t.Cleanup(ts.Close)
	c := openStream(t, ts.URL)
	waitClients(t, d.Hub, 1)
	d.Hub.Publish("metrics", LiveSnapshot(context.Background(), d, d.Now()))
	data := c.next(t, "metrics")
	if !strings.Contains(data, `"onlineNow":0`) || !strings.Contains(data, `"sseClients":1`) || !strings.Contains(data, `"rssBytes"`) {
		t.Fatalf("metrics=%s", data)
	}
}
