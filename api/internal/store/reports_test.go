package store

import (
	"context"
	"testing"
	"time"
)

var ict = time.FixedZone("ICT", 7*3600)

func TestDailyCountsZeroFilledInLocalDays(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	now := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	add := func(at time.Time) { s.InsertEvent(ctx, Event{Type: "page_view", Path: "/", CreatedAt: at}) }
	add(time.Date(2026, 12, 13, 18, 0, 0, 0, time.UTC)) // 01:00 on the 14th in ICT
	add(time.Date(2026, 12, 13, 16, 0, 0, 0, time.UTC)) // 23:00 on the 13th in ICT
	add(time.Date(2026, 12, 13, 16, 30, 0, 0, time.UTC))
	add(now.Add(-40 * 24 * time.Hour)) // outside the window

	got, err := s.DailyCounts(ctx, "page_view", 30, now, ict)
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 30 || got[0].Date != "2026-11-15" || got[29].Date != "2026-12-14" {
		t.Fatalf("len=%d first=%v last=%v", len(got), got[0], got[29])
	}
	if got[29].Count != 1 || got[28].Count != 2 || got[27].Count != 0 {
		t.Fatalf("tail=%v", got[27:])
	}
}

func TestTopPathsStripsQuery(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	now := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	for _, p := range []string{"/", "/?email=a@b.c", "/", "/projects", "/old"} {
		s.InsertEvent(ctx, Event{Type: "page_view", Path: p, CreatedAt: now})
	}
	s.InsertEvent(ctx, Event{Type: "contact_click", Path: "/", CreatedAt: now}) // not a page view
	s.InsertEvent(ctx, Event{Type: "page_view", Path: "/old", CreatedAt: now.Add(-30 * 24 * time.Hour)})
	got, err := s.TopPaths(ctx, now.Add(-7*24*time.Hour), 5)
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 3 || got[0].Path != "/" || got[0].Count != 3 || got[1].Count != 1 {
		t.Fatalf("got=%+v", got)
	}
	for _, p := range got {
		for _, ch := range p.Path {
			if ch == '?' {
				t.Fatalf("path keeps query: %q", p.Path)
			}
		}
	}
}

func TestListEventsPagination(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	base := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	for i := 0; i < 5; i++ {
		s.InsertEvent(ctx, Event{Type: "page_view", Path: "/", CreatedAt: base.Add(time.Duration(i) * time.Second)})
	}
	s.InsertEvent(ctx, Event{Type: "error", Path: "/x", CreatedAt: base})
	page1, _ := s.ListEvents(ctx, "page_view", 2, 0)
	page2, _ := s.ListEvents(ctx, "page_view", 2, page1[len(page1)-1].ID)
	page3, _ := s.ListEvents(ctx, "page_view", 2, page2[len(page2)-1].ID)
	if len(page1) != 2 || len(page2) != 2 || len(page3) != 1 {
		t.Fatalf("sizes %d %d %d", len(page1), len(page2), len(page3))
	}
	seen := map[int64]bool{}
	for _, p := range [][]EventRow{page1, page2, page3} {
		for _, e := range p {
			if seen[e.ID] || e.Type != "page_view" {
				t.Fatalf("dup or wrong type: %+v", e)
			}
			seen[e.ID] = true
		}
	}
	if page1[0].ID < page1[1].ID {
		t.Fatal("not newest-first")
	}
	all, _ := s.ListEvents(ctx, "", 10, 0)
	if len(all) != 6 {
		t.Fatalf("all=%d, want 6", len(all))
	}
}

func TestListContactsNewestFirst(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	for _, k := range []string{"a", "b", "c"} {
		s.InsertContact(ctx, sample(k))
	}
	got, err := s.ListContacts(ctx, 2, 0)
	if err != nil || len(got) != 2 || got[0].IdempotencyKey != "c" || got[1].IdempotencyKey != "b" {
		t.Fatalf("got=%+v err=%v", got, err)
	}
	rest, _ := s.ListContacts(ctx, 2, got[1].ID)
	if len(rest) != 1 || rest[0].IdempotencyKey != "a" {
		t.Fatalf("rest=%+v", rest)
	}
}
