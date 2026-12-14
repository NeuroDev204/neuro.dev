package store

import (
	"context"
	"testing"
	"time"
)

func TestCountsSince(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	since := time.Date(2026, 12, 14, 0, 0, 0, 0, time.UTC)
	ev := func(typ string, at time.Time) { s.InsertEvent(ctx, Event{Type: typ, Path: "/", CreatedAt: at}) }
	ev("page_view", since.Add(time.Hour))
	ev("page_view", since.Add(-time.Hour)) // before the cut-off
	ev("contact_click", since.Add(time.Hour))
	ev("error", since.Add(2*time.Hour))
	old := sample("old")
	old.CreatedAt = since.Add(-48 * time.Hour)
	s.InsertContact(ctx, old) // unsent and old
	recent := sample("new")
	recent.CreatedAt = since.Add(time.Hour)
	id, _, _ := s.InsertContact(ctx, recent)
	s.MarkNotified(ctx, id)

	c, err := s.CountsSince(ctx, since)
	if err != nil {
		t.Fatal(err)
	}
	if c.PageViews != 1 || c.ContactClicks != 1 || c.Errors != 1 || c.Contacts != 1 || c.UnsentEmails != 1 {
		t.Fatalf("counts=%+v", c)
	}
}
