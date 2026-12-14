package store

import (
	"context"
	"path/filepath"
	"sync"
	"testing"
	"time"
)

func open(t *testing.T) *Store {
	t.Helper()
	s, err := Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { s.Close() })
	return s
}

func pragma(t *testing.T, s *Store, name string) string {
	t.Helper()
	var v string
	if err := s.DB().QueryRow("PRAGMA " + name).Scan(&v); err != nil {
		t.Fatal(err)
	}
	return v
}

func TestOpenAppliesPragmas(t *testing.T) {
	s := open(t)
	if v := pragma(t, s, "journal_mode"); v != "wal" {
		t.Errorf("journal_mode=%s", v)
	}
	if v := pragma(t, s, "synchronous"); v != "2" {
		t.Errorf("synchronous=%s", v)
	}
	if v := pragma(t, s, "foreign_keys"); v != "1" {
		t.Errorf("foreign_keys=%s", v)
	}
}

func TestMigrationsIdempotent(t *testing.T) {
	p := filepath.Join(t.TempDir(), "t.db")
	for i := 0; i < 2; i++ {
		s, err := Open(p)
		if err != nil {
			t.Fatal(err)
		}
		var n int
		s.DB().QueryRow("SELECT COUNT(*) FROM schema_migrations").Scan(&n)
		if n != 3 {
			t.Errorf("open %d: schema_migrations rows=%d", i, n)
		}
		s.Close()
	}
}

func TestReopenKeepsData(t *testing.T) {
	p := filepath.Join(t.TempDir(), "t.db")
	s, _ := Open(p)
	if _, err := s.DB().Exec("INSERT INTO events(type,path,meta,visitor_hash,created_at) VALUES('page_view','/','{}','h','2026-01-01T00:00:00Z')"); err != nil {
		t.Fatal(err)
	}
	s.Close()
	s, err := Open(p)
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	var n int
	s.DB().QueryRow("SELECT COUNT(*) FROM events").Scan(&n)
	if n != 1 {
		t.Fatalf("events=%d", n)
	}
}

func TestConcurrentWrites(t *testing.T) {
	s := open(t)
	var wg sync.WaitGroup
	errs := make(chan error, 50)
	for g := 0; g < 50; g++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := 0; i < 20; i++ {
				if err := s.InsertEvent(context.Background(), Event{Type: "page_view", Path: "/", VisitorHash: "h", CreatedAt: time.Now()}); err != nil {
					errs <- err
					return
				}
			}
		}()
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		t.Fatal(err)
	}
	var n int
	s.DB().QueryRow("SELECT COUNT(*) FROM events").Scan(&n)
	if n != 1000 {
		t.Fatalf("events=%d want 1000", n)
	}
}

func TestSeedGreenTech(t *testing.T) {
	s := open(t)
	var n int
	s.DB().QueryRow("SELECT COUNT(*) FROM projects WHERE slug='greentech' AND status='published' AND featured=1").Scan(&n)
	if n != 1 {
		t.Fatalf("greentech rows=%d", n)
	}
}

func TestMigration0003KeepsDataAndBackfillsCustomers(t *testing.T) {
	s, err := openRaw(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	if err := s.migrateUpTo("0002_seed_greentech.sql"); err != nil {
		t.Fatal(err)
	}
	exec := func(q string, args ...any) {
		t.Helper()
		if _, err := s.DB().Exec(q, args...); err != nil {
			t.Fatalf("%s: %v", q, err)
		}
	}
	ins := "INSERT INTO contacts(idempotency_key,name,email,project_type,budget,timeline,message,source,notified,created_at) VALUES(?,?,?,'Full MVP','Not specified','Flexible','hi','direct',1,?)"
	exec(ins, "k1", "An cũ", "an@x.io", "2026-12-01T10:00:00Z")
	exec(ins, "k2", "An mới", "AN@x.io ", "2026-12-10T10:00:00Z")
	exec(ins, "k3", "Bình", "binh@x.io", "2026-12-05T10:00:00Z")
	exec("INSERT INTO events(type,path,meta,visitor_hash,created_at) VALUES('page_view','/','{}','h','2026-12-01T00:00:00Z')")
	exec("INSERT INTO events(type,path,meta,visitor_hash,created_at) VALUES('page_view','/projects','{}','h','2026-12-02T00:00:00Z')")
	var maxID int
	s.DB().QueryRow("SELECT MAX(id) FROM events").Scan(&maxID)

	if err := s.migrateUpTo(""); err != nil {
		t.Fatal(err)
	}
	count := func(q string) int {
		t.Helper()
		var n int
		if err := s.DB().QueryRow(q).Scan(&n); err != nil {
			t.Fatalf("%s: %v", q, err)
		}
		return n
	}
	if n := count("SELECT COUNT(*) FROM contacts"); n != 3 {
		t.Errorf("contacts=%d", n)
	}
	if n := count("SELECT COUNT(*) FROM events WHERE sid=''"); n != 2 {
		t.Errorf("events with empty sid=%d", n)
	}
	if n := count("SELECT MAX(id) FROM events"); n != maxID {
		t.Errorf("event ids changed: max %d want %d", n, maxID)
	}
	if n := count("SELECT COUNT(*) FROM customers"); n != 2 {
		t.Errorf("customers=%d", n)
	}
	if n := count("SELECT COUNT(*) FROM contacts WHERE customer_id IS NULL"); n != 0 {
		t.Errorf("unlinked contacts=%d", n)
	}
	var name, created, updated, status string
	if err := s.DB().QueryRow("SELECT name, created_at, updated_at, status FROM customers WHERE email='an@x.io'").Scan(&name, &created, &updated, &status); err != nil {
		t.Fatal(err)
	}
	if name != "An mới" || created != "2026-12-01T10:00:00Z" || updated != "2026-12-10T10:00:00Z" || status != "new" {
		t.Errorf("an@x.io = %q %q %q %q", name, created, updated, status)
	}
	if n := count("SELECT COUNT(DISTINCT customer_id) FROM contacts WHERE lower(trim(email))='an@x.io'"); n != 1 {
		t.Errorf("an@x.io contacts spread over %d customers", n)
	}
	exec("INSERT INTO events(type,path,meta,visitor_hash,created_at,sid) VALUES('project_click','/','{}','h','2026-12-03T00:00:00Z','')")
	if _, err := s.DB().Exec("INSERT INTO events(type,path,meta,visitor_hash,created_at) VALUES('bogus','/','{}','h','2026-12-03T00:00:00Z')"); err == nil {
		t.Error("type bogus accepted")
	}
	for _, tbl := range []string{"sessions", "blocked_ips"} {
		count("SELECT COUNT(*) FROM " + tbl)
	}
}
