package store

import (
	"context"
	"testing"
	"time"
)

func TestPruneEvents(t *testing.T) {
	s := open(t)
	now := time.Date(2026, 12, 14, 0, 0, 0, 0, time.UTC)
	ins := func(typ string, age time.Duration) {
		if err := s.InsertEvent(context.Background(), Event{Type: typ, Path: "/", CreatedAt: now.Add(-age)}); err != nil {
			t.Fatal(err)
		}
	}
	day := 24 * time.Hour
	ins("page_view", 181*day)
	ins("page_view", 179*day)
	ins("error", 400*day)
	n, err := s.PruneEvents(context.Background(), "page_view", now.Add(-180*day))
	if err != nil || n != 1 {
		t.Fatalf("pruned=%d err=%v", n, err)
	}
	var total int
	s.DB().QueryRow("SELECT COUNT(*) FROM events").Scan(&total)
	if total != 2 {
		t.Fatalf("remaining=%d, want 2", total)
	}
}

func TestCountSince(t *testing.T) {
	s := open(t)
	now := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	s.InsertEvent(context.Background(), Event{Type: "page_view", CreatedAt: now.Add(-time.Hour)})
	s.InsertEvent(context.Background(), Event{Type: "page_view", CreatedAt: now.Add(-48 * time.Hour)})
	s.InsertEvent(context.Background(), Event{Type: "contact_click", CreatedAt: now.Add(-time.Hour)})
	n, err := s.CountSince(context.Background(), "page_view", now.Add(-24*time.Hour))
	if err != nil || n != 1 {
		t.Fatalf("n=%d err=%v", n, err)
	}
}
