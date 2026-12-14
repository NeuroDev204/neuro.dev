package store

import (
	"context"
	"errors"
	"testing"
)

func seedProject(t *testing.T, s *Store, slug, status string, featured, sort int) {
	t.Helper()
	_, err := s.DB().Exec(`INSERT INTO projects(slug,status,featured,sort_order,title_en,title_vi,created_at,updated_at)
		VALUES(?,?,?,?,?,?,'2026-12-14T00:00:00Z','2026-12-14T00:00:00Z')`, slug, status, featured, sort, slug, slug)
	if err != nil {
		t.Fatal(err)
	}
}

func TestListPublishedOrdersAndFilters(t *testing.T) {
	s := open(t)
	seedProject(t, s, "draft-one", "draft", 1, 1)
	seedProject(t, s, "second", "published", 0, 5)
	all, err := s.ListPublished(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if len(all) != 2 || all[0].Slug != "greentech" || all[1].Slug != "second" {
		t.Fatalf("all=%+v", all)
	}
	feat, _ := s.ListPublished(context.Background(), true)
	if len(feat) != 1 || feat[0].Slug != "greentech" {
		t.Fatalf("featured=%+v", feat)
	}
	if got := all[0].Rows; len(got) != 5 || got[1].Badge.VI != "Sản phẩm" {
		t.Fatalf("rows=%+v", got)
	}
}

func TestGetPublishedDraftIsNotFound(t *testing.T) {
	s := open(t)
	seedProject(t, s, "draft-one", "draft", 0, 1)
	if _, err := s.GetPublished(context.Background(), "draft-one"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("err=%v", err)
	}
	if _, err := s.GetPublished(context.Background(), "greentech"); err != nil {
		t.Fatal(err)
	}
}
