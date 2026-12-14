package store

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"testing"
	"time"
)

var t0 = time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)

func proj(slug string, featured bool, status string) Project {
	return Project{Slug: slug, Status: status, Featured: featured, SortOrder: 9, WindowTitle: slug + ".dev",
		StatusLabel: Localized{"Live", "Đang chạy"}, Title: Localized{"T " + slug, "Tiêu đề " + slug},
		Description: Localized{"d", "mô tả"}, Badges: LocalizedList{[]string{"Go"}, []string{"Go"}},
		Rows:    []Row{{Label: "/", Badge: Localized{"Home", "Trang chủ"}}},
		SiteURL: "https://" + slug + ".dev"}
}

func TestCreateAndGetRoundTrip(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	if err := s.CreateProject(ctx, proj("demo", false, "published"), t0); err != nil {
		t.Fatal(err)
	}
	got, err := s.GetPublished(ctx, "demo")
	if err != nil {
		t.Fatal(err)
	}
	if got.Title.VI != "Tiêu đề demo" || got.Rows[0].Badge.VI != "Trang chủ" || got.Badges.EN[0] != "Go" || got.Status != "published" {
		t.Fatalf("got=%+v", got)
	}
}

func TestCreateDuplicateSlug(t *testing.T) {
	s := open(t)
	if err := s.CreateProject(context.Background(), proj("greentech", false, "draft"), t0); !errors.Is(err, ErrConflict) {
		t.Fatalf("err=%v, want ErrConflict", err)
	}
}

func TestFeaturedLimit(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	for i := 1; i <= 3; i++ { // greentech + 3 = 4 featured published
		if err := s.CreateProject(ctx, proj(fmt.Sprintf("f%d", i), true, "published"), t0); err != nil {
			t.Fatalf("f%d: %v", i, err)
		}
	}
	if err := s.CreateProject(ctx, proj("f4", true, "published"), t0); !errors.Is(err, ErrFeaturedLimit) {
		t.Fatalf("fifth featured: err=%v, want ErrFeaturedLimit", err)
	}
	var n int
	s.DB().QueryRow("SELECT COUNT(*) FROM projects WHERE slug='f4'").Scan(&n)
	if n != 0 {
		t.Fatal("rejected project was written anyway")
	}
	if err := s.CreateProject(ctx, proj("d1", true, "draft"), t0); err != nil {
		t.Fatalf("featured draft must be allowed: %v", err)
	}
	if err := s.CreateProject(ctx, proj("p1", false, "published"), t0); err != nil {
		t.Fatalf("non-featured published must be allowed: %v", err)
	}
	// promoting a fifth via update is capped too
	if err := s.UpdateProject(ctx, proj("p1", true, "published"), t0); !errors.Is(err, ErrFeaturedLimit) {
		t.Fatalf("update to featured: err=%v, want ErrFeaturedLimit", err)
	}
	// but re-saving an already-featured project is fine
	if err := s.UpdateProject(ctx, proj("f1", true, "published"), t0); err != nil {
		t.Fatalf("resave featured: %v", err)
	}
}

func TestFeaturedLimitConcurrent(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	for i := 1; i <= 2; i++ { // greentech + 2 = 3 featured published; room for exactly one more
		s.CreateProject(ctx, proj(fmt.Sprintf("f%d", i), true, "published"), t0)
	}
	var wg sync.WaitGroup
	results := make(chan error, 10)
	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			results <- s.CreateProject(ctx, proj(fmt.Sprintf("race%d", i), true, "published"), t0)
		}(i)
	}
	wg.Wait()
	close(results)
	ok := 0
	for err := range results {
		if err == nil {
			ok++
		} else if !errors.Is(err, ErrFeaturedLimit) {
			t.Fatalf("unexpected error: %v", err)
		}
	}
	if ok != 1 {
		t.Fatalf("%d creations succeeded, want exactly 1", ok)
	}
}

func TestUpdateAndDelete(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	s.CreateProject(ctx, proj("demo", false, "published"), t0)
	p := proj("demo", false, "published")
	p.Description = Localized{"changed", "đã đổi"}
	if err := s.UpdateProject(ctx, p, t0.Add(time.Hour)); err != nil {
		t.Fatal(err)
	}
	got, _ := s.GetPublished(ctx, "demo")
	if got.Description.VI != "đã đổi" {
		t.Fatalf("got=%+v", got)
	}
	if err := s.UpdateProject(ctx, proj("missing", false, "draft"), t0); !errors.Is(err, ErrNotFound) {
		t.Fatalf("update missing: %v", err)
	}
	if err := s.DeleteProject(ctx, "demo"); err != nil {
		t.Fatal(err)
	}
	if err := s.DeleteProject(ctx, "demo"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("delete twice: %v", err)
	}
	all, _ := s.ListAllProjects(ctx)
	if len(all) != 1 || all[0].Slug != "greentech" {
		t.Fatalf("all=%+v", all)
	}
}

func TestListAllIncludesDrafts(t *testing.T) {
	s := open(t)
	s.CreateProject(context.Background(), proj("hidden", false, "draft"), t0)
	all, _ := s.ListAllProjects(context.Background())
	pub, _ := s.ListPublished(context.Background(), false)
	if len(all) != 2 || len(pub) != 1 {
		t.Fatalf("all=%d published=%d", len(all), len(pub))
	}
}
