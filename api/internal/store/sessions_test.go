package store

import (
	"context"
	"errors"
	"testing"
	"time"
)

var sessT0 = time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)

func sid(n int) string { return "6f1c2a4e-1b2c-4d3e-8f90-00000000000" + string(rune('0'+n)) }

func f64(v float64) *float64 { return &v }

func hit(s *Store, t *testing.T, h SessionHit) {
	t.Helper()
	if err := s.TouchSession(context.Background(), h); err != nil {
		t.Fatal(err)
	}
}

func TestListSessionsFiltersAndPages(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	hit(s, t, SessionHit{SID: sid(1), At: sessT0.Add(-time.Minute), Country: "VN", City: "Hà Nội", Device: "desktop", IP: "203.0.113.1"})
	hit(s, t, SessionHit{SID: sid(2), At: sessT0.Add(-time.Minute), Country: "VN", Device: "mobile"}) // same second as sid(1)
	hit(s, t, SessionHit{SID: sid(3), At: sessT0.Add(-3 * time.Minute), Country: "SG", Device: "desktop"})
	hit(s, t, SessionHit{SID: sid(4), At: sessT0.Add(-4 * time.Minute), Country: "US", Device: "bot", Bot: true})
	hit(s, t, SessionHit{SID: sid(5), At: sessT0.Add(-5 * time.Minute), Device: "desktop"})
	want := map[string]int{"all": 5, "vn": 2, "world": 2, "mobile": 1, "bot": 1}
	for kind, n := range want {
		got, err := s.ListSessions(ctx, SessionFilter{Kind: kind, Limit: 50})
		if err != nil || len(got) != n {
			t.Errorf("%s: %d sessions, err=%v; want %d", kind, len(got), err, n)
		}
	}
	if _, err := s.ListSessions(ctx, SessionFilter{Kind: "nope", Limit: 5}); err == nil {
		t.Error("unknown kind accepted")
	}
	seen := map[string]bool{}
	f := SessionFilter{Kind: "all", Limit: 2}
	for page := 0; page < 5; page++ {
		got, err := s.ListSessions(ctx, f)
		if err != nil {
			t.Fatal(err)
		}
		for _, x := range got {
			if seen[x.SID] {
				t.Fatalf("duplicate %s on page %d", x.SID, page)
			}
			seen[x.SID] = true
		}
		if len(got) < 2 {
			break
		}
		f.Before, f.BeforeSID = got[len(got)-1].LastSeen, got[len(got)-1].SID
	}
	if len(seen) != 5 {
		t.Fatalf("paging saw %d of 5 sessions", len(seen))
	}
	first, _ := s.ListSessions(ctx, SessionFilter{Kind: "all", Limit: 1})
	if first[0].IP != "203.0.113.1" && first[0].SID == sid(1) {
		t.Errorf("ip not returned")
	}
}

func TestGetSessionPageSeconds(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	for i, off := range []int{0, 40, 100} {
		at := sessT0.Add(time.Duration(off) * time.Second)
		hit(s, t, SessionHit{SID: sid(1), At: at, PageView: true, Lat: f64(10.8), Lon: f64(106.6)})
		s.InsertEvent(ctx, Event{Type: "page_view", Path: []string{"/", "/projects", "/projects/greentech"}[i], SID: sid(1), CreatedAt: at})
	}
	s.InsertEvent(ctx, Event{Type: "contact_click", Path: "/", SID: sid(1), CreatedAt: sessT0.Add(110 * time.Second)})
	hit(s, t, SessionHit{SID: sid(1), At: sessT0.Add(110 * time.Second)})
	c := contact("k1", "An", "an@x.io", "direct", sessT0.Add(120*time.Second))
	c.SID = sid(1)
	s.InsertContact(ctx, c)

	sess, pages, cust, err := s.GetSession(ctx, sid(1))
	if err != nil {
		t.Fatal(err)
	}
	if len(pages) != 3 || pages[0].Path != "/" || *pages[0].Seconds != 40 || *pages[1].Seconds != 60 || pages[2].Seconds != nil {
		t.Fatalf("pages=%+v", pages)
	}
	if sess.PageViews != 3 || sess.DurationSeconds != 110 || sess.Lat == nil || *sess.Lat != 10.8 || cust == nil || *cust == 0 {
		t.Fatalf("session=%+v customer=%v", sess, cust)
	}
	if _, _, _, err := s.GetSession(ctx, sid(9)); !errors.Is(err, ErrNotFound) {
		t.Fatalf("missing session err=%v", err)
	}
}

func TestDeleteSessionRemovesEvents(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	hit(s, t, SessionHit{SID: sid(1), At: sessT0, PageView: true})
	s.InsertEvent(ctx, Event{Type: "page_view", Path: "/", SID: sid(1), CreatedAt: sessT0})
	s.InsertEvent(ctx, Event{Type: "page_view", Path: "/", SID: sid(2), CreatedAt: sessT0})
	c := contact("k1", "An", "an@x.io", "direct", sessT0)
	c.SID = sid(1)
	s.InsertContact(ctx, c)
	if err := s.DeleteSession(ctx, sid(1)); err != nil {
		t.Fatal(err)
	}
	var events, contacts, linked int
	s.DB().QueryRow("SELECT COUNT(*) FROM events").Scan(&events)
	s.DB().QueryRow("SELECT COUNT(*) FROM contacts").Scan(&contacts)
	s.DB().QueryRow("SELECT COUNT(*) FROM contacts WHERE sid<>''").Scan(&linked)
	if events != 1 || contacts != 1 || linked != 0 {
		t.Fatalf("events=%d contacts=%d linked=%d", events, contacts, linked)
	}
	if err := s.DeleteSession(ctx, sid(1)); !errors.Is(err, ErrNotFound) {
		t.Fatalf("second delete err=%v", err)
	}
}

func TestForgetIPsAfter30Days(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	hit(s, t, SessionHit{SID: sid(1), At: sessT0.AddDate(0, 0, -29), IP: "203.0.113.1", UA: "UA1", City: "Huế"})
	hit(s, t, SessionHit{SID: sid(2), At: sessT0.AddDate(0, 0, -31), IP: "203.0.113.2", UA: "UA2", City: "Huế"})
	hit(s, t, SessionHit{SID: sid(3), At: sessT0.AddDate(0, 0, -200)})
	n, err := s.ForgetIPs(ctx, sessT0.AddDate(0, 0, -30))
	if err != nil || n != 1 {
		t.Fatalf("forgot %d, err=%v", n, err)
	}
	recent, _, _, _ := s.GetSession(ctx, sid(1))
	old, _, _, _ := s.GetSession(ctx, sid(2))
	if recent.IP != "203.0.113.1" || recent.UA != "UA1" || old.IP != "" || old.UA != "" || old.City != "Huế" {
		t.Fatalf("recent=%+v old=%+v", recent, old)
	}
	if n, err := s.PruneSessions(ctx, sessT0.AddDate(0, 0, -180)); err != nil || n != 1 {
		t.Fatalf("pruned %d, err=%v", n, err)
	}
}

func TestSummaryTop5(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	hit(s, t, SessionHit{SID: sid(1), At: sessT0, Country: "VN", City: "Hồ Chí Minh", Device: "mobile", Browser: "Safari 18", Referrer: "www.google.com"})
	hit(s, t, SessionHit{SID: sid(2), At: sessT0, Country: "VN", City: "Hồ Chí Minh", Device: "desktop", Browser: "Chrome 131"})
	hit(s, t, SessionHit{SID: sid(3), At: sessT0, Country: "SG", Device: "bot", Browser: "Googlebot", Bot: true})
	hit(s, t, SessionHit{SID: sid(4), At: sessT0.Add(-48 * time.Hour), Country: "JP"}) // outside the window
	sum, err := s.SummarizeSessions(ctx, sessT0.Add(-24*time.Hour))
	if err != nil {
		t.Fatal(err)
	}
	if sum.Total != 3 || sum.Humans != 2 || len(sum.Countries) != 2 || sum.Countries[0] != (Tally{"Hồ Chí Minh, VN", 2}) || sum.Countries[1] != (Tally{"SG", 1}) {
		t.Fatalf("summary=%+v", sum)
	}
	if len(sum.Referrers) != 2 || sum.Referrers[0] != (Tally{"", 2}) {
		t.Fatalf("referrers=%+v", sum.Referrers)
	}
}

func TestBlockedIPs(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	for i := 0; i < 2; i++ {
		if err := s.BlockIP(ctx, "203.0.113.5", "me@x.io", sessT0); err != nil {
			t.Fatal(err)
		}
	}
	list, _ := s.ListBlocked(ctx)
	if ok, _ := s.IsBlocked(ctx, "203.0.113.5"); !ok || len(list) != 1 || list[0].By != "me@x.io" {
		t.Fatalf("list=%+v", list)
	}
	if err := s.UnblockIP(ctx, "203.0.113.5"); err != nil {
		t.Fatal(err)
	}
	if err := s.UnblockIP(ctx, "203.0.113.5"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("second unblock err=%v", err)
	}
}

func TestOnlineNow(t *testing.T) {
	s := open(t)
	hit(s, t, SessionHit{SID: sid(1), At: sessT0.Add(-4 * time.Minute)})
	hit(s, t, SessionHit{SID: sid(2), At: sessT0.Add(-6 * time.Minute)})
	hit(s, t, SessionHit{SID: sid(3), At: sessT0.Add(-time.Minute), Bot: true, Device: "bot"})
	n, err := s.OnlineNow(context.Background(), sessT0.Add(-5*time.Minute))
	if err != nil || n != 1 {
		t.Fatalf("online=%d err=%v", n, err)
	}
	if s.SizeBytes() <= 0 {
		t.Fatal("SizeBytes = 0")
	}
}
