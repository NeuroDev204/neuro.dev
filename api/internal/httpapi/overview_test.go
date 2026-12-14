package httpapi

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func TestOverviewTodayUsesConfiguredTimezone(t *testing.T) {
	h, st := newTestServer(t) // Now = 2026-12-14 12:00 UTC = 19:00 ICT; "today" starts 2026-12-13 17:00 UTC
	ctx := context.Background()
	st.InsertEvent(ctx, store.Event{Type: "page_view", Path: "/", CreatedAt: time.Date(2026, 12, 13, 18, 0, 0, 0, time.UTC)}) // 01:00 on the 14th in ICT: today
	st.InsertEvent(ctx, store.Event{Type: "page_view", Path: "/", CreatedAt: time.Date(2026, 12, 13, 16, 0, 0, 0, time.UTC)}) // 23:00 on the 13th in ICT: yesterday
	rr := do(h, "GET", "/admin/v1/overview")
	if rr.Code != 200 {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	var out struct {
		Today        struct{ PageViews, ContactClicks, Errors, Contacts int } `json:"today"`
		UnsentEmails int                                                      `json:"unsentEmails"`
		System       struct {
			RPS           []int `json:"rps"`
			UptimeSeconds int64 `json:"uptimeSeconds"`
		} `json:"system"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &out); err != nil {
		t.Fatal(err)
	}
	if out.Today.PageViews != 1 {
		t.Fatalf("pageViews today=%d, want 1", out.Today.PageViews)
	}
	if len(out.System.RPS) != 60 || out.System.UptimeSeconds != 3600 {
		t.Fatalf("system=%+v", out.System)
	}
}
