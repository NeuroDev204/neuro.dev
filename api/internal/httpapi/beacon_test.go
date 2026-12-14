package httpapi

import (
	"context"
	"database/sql"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

const iphoneUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"

func sidN(n int) string { return fmt.Sprintf("6f1c2a4e-1b2c-4d3e-8f90-%012d", n) }

var hcmHeaders = map[string]string{
	"CF-IPCountry": "VN", "cf-ipcity": "Hồ Chí Minh", "cf-region": "Ho Chi Minh",
	"cf-iplatitude": "10.82", "cf-iplongitude": "106.63", "cf-timezone": "Asia/Ho_Chi_Minh",
}

func beacon(h http.Handler, ip, ua string, hdr map[string]string, b string) *httptest.ResponseRecorder {
	req := httptest.NewRequest("POST", "/v1/events", strings.NewReader(b))
	req.Header.Set("Content-Type", "text/plain;charset=UTF-8")
	req.Header.Set("Origin", "https://neuro.io.vn")
	req.Header.Set("CF-Connecting-IP", ip)
	req.Header.Set("User-Agent", ua)
	for k, v := range hdr {
		req.Header.Set(k, v)
	}
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

type sessRow struct {
	IP, UA                                                   sql.NullString
	Country, Region, City, TZ, Device, OS, Browser, Referrer string
	Landing, Screen, Lang, FirstSeen, LastSeen               string
	Lat, Lon                                                 sql.NullFloat64
	Bot, PageViews                                           int
}

func session(t *testing.T, st *store.Store, sid string) (sessRow, bool) {
	t.Helper()
	var r sessRow
	err := st.DB().QueryRow(`SELECT ip,ua,country,region,city,tz,device,os,browser,referrer,landing,screen,lang,first_seen,last_seen,lat,lon,bot,page_views
		FROM sessions WHERE sid=?`, sid).Scan(&r.IP, &r.UA, &r.Country, &r.Region, &r.City, &r.TZ, &r.Device, &r.OS, &r.Browser, &r.Referrer,
		&r.Landing, &r.Screen, &r.Lang, &r.FirstSeen, &r.LastSeen, &r.Lat, &r.Lon, &r.Bot, &r.PageViews)
	if err == sql.ErrNoRows {
		return r, false
	}
	if err != nil {
		t.Fatal(err)
	}
	return r, true
}

func TestBeaconCreatesSession(t *testing.T) {
	d, st := testDeps(t, &fakeMailer{})
	clock := d.Now()
	d.Now = func() time.Time { return clock }
	h := New(d)
	sid := sidN(1)
	rr := beacon(h, "203.0.113.9", iphoneUA, hcmHeaders,
		`{"type":"page_view","path":"/","sid":"`+sid+`","ref":"https://www.google.com/search?q=x","screen":"390x844","lang":"vi-VN"}`)
	if rr.Code != 204 {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	s, ok := session(t, st, sid)
	if !ok {
		t.Fatal("no session row")
	}
	if s.IP.String != "203.0.113.9" || s.UA.String != iphoneUA || s.Country != "VN" || s.City != "Hồ Chí Minh" || s.Region != "Ho Chi Minh" ||
		s.TZ != "Asia/Ho_Chi_Minh" || s.Device != "mobile" || s.OS != "iOS 18.1" || s.Browser != "Safari 18" || s.Referrer != "www.google.com" ||
		s.Landing != "/" || s.Screen != "390x844" || s.Lang != "vi-VN" || s.PageViews != 1 || s.Bot != 0 ||
		!s.Lat.Valid || s.Lat.Float64 != 10.82 || !s.Lon.Valid || s.Lon.Float64 != 106.63 {
		t.Fatalf("session=%+v", s)
	}
	clock = clock.Add(time.Minute)
	beacon(h, "203.0.113.9", iphoneUA, hcmHeaders, `{"type":"page_view","path":"/projects","sid":"`+sid+`"}`)
	s2, _ := session(t, st, sid)
	if s2.PageViews != 2 || s2.LastSeen == s.LastSeen || s2.FirstSeen != s.FirstSeen || s2.Landing != "/" || s2.Referrer != "www.google.com" {
		t.Fatalf("second hit: %+v", s2)
	}
	var evSid string
	st.DB().QueryRow("SELECT sid FROM events WHERE path='/projects'").Scan(&evSid)
	if evSid != sid {
		t.Fatalf("event sid=%q", evSid)
	}
}

func TestBeaconProjectClick(t *testing.T) {
	h, st := newTestServer(t)
	if rr := beacon(h, "203.0.113.9", iphoneUA, nil, `{"type":"project_click","path":"/projects","sid":"`+sidN(2)+`","slug":"greentech","target":"site"}`); rr.Code != 204 {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	var meta string
	st.DB().QueryRow("SELECT meta FROM events WHERE type='project_click'").Scan(&meta)
	if meta != `{"slug":"greentech","target":"site"}` {
		t.Fatalf("meta=%s", meta)
	}
	if s, _ := session(t, st, sidN(2)); s.PageViews != 0 {
		t.Fatalf("a click is not a page view: %+v", s)
	}
}

func TestBeaconConcurrentSameSid(t *testing.T) {
	h, st := newTestServer(t)
	sid := sidN(3)
	var wg sync.WaitGroup
	codes := make(chan int, 20)
	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			codes <- beacon(h, "203.0.113.9", iphoneUA, hcmHeaders, fmt.Sprintf(`{"type":"page_view","path":"/p%d","sid":"%s"}`, i, sid)).Code
		}(i)
	}
	wg.Wait()
	close(codes)
	for c := range codes {
		if c != 204 {
			t.Fatalf("status=%d", c)
		}
	}
	var events, sessions int
	st.DB().QueryRow("SELECT COUNT(*) FROM events WHERE sid=?", sid).Scan(&events)
	st.DB().QueryRow("SELECT COUNT(*) FROM sessions").Scan(&sessions)
	s, _ := session(t, st, sid)
	if events != 20 || sessions != 1 || s.PageViews != 20 {
		t.Fatalf("events=%d sessions=%d pageViews=%d", events, sessions, s.PageViews)
	}
}

func TestBeaconHostileFields(t *testing.T) {
	h, st := newTestServer(t)
	if rr := beacon(h, "1.1.1.1", iphoneUA, nil, `{"type":"page_view","path":"/","sid":"abc"}`); rr.Code != 400 {
		t.Errorf("bad sid: status=%d", rr.Code)
	}
	for _, b := range []string{
		`{"type":"project_click","path":"/","sid":"` + sidN(9) + `","target":"site"}`,
		`{"type":"project_click","path":"/","sid":"` + sidN(9) + `","slug":"../x","target":"site"}`,
		`{"type":"project_click","path":"/","sid":"` + sidN(9) + `","slug":"greentech","target":"elsewhere"}`,
	} {
		if rr := beacon(h, "1.1.1.1", iphoneUA, nil, b); rr.Code != 400 {
			t.Errorf("%s: status=%d", b, rr.Code)
		}
	}
	cases := []struct {
		name  string
		field string
		hdr   map[string]string
		ua    string
		check func(s sessRow) bool
	}{
		{"javascript ref", `"ref":"javascript:alert(1)"`, nil, iphoneUA, func(s sessRow) bool { return s.Referrer == "" }},
		{"same-site ref", `"ref":"https://neuro.io.vn/x"`, nil, iphoneUA, func(s sessRow) bool { return s.Referrer == "" }},
		{"huge screen", `"screen":"9999999x1"`, nil, iphoneUA, func(s sessRow) bool { return s.Screen == "" }},
		{"script lang", `"lang":"<script>"`, nil, iphoneUA, func(s sessRow) bool { return s.Lang == "" }},
		{"4 KB UA", `"lang":"vi"`, nil, strings.Repeat("A", 4096), func(s sessRow) bool { return len(s.UA.String) <= 512 }},
		{"Tor country", `"lang":"vi"`, map[string]string{"CF-IPCountry": "T1"}, iphoneUA, func(s sessRow) bool { return s.Country == "" }},
		{"bad latitude", `"lang":"vi"`, map[string]string{"cf-iplatitude": "999", "cf-iplongitude": "abc"}, iphoneUA, func(s sessRow) bool { return !s.Lat.Valid && !s.Lon.Valid }},
		{"control chars in city", `"lang":"vi"`, map[string]string{"cf-ipcity": "Hà\x01Nội"}, iphoneUA, func(s sessRow) bool { return s.City == "" }},
		{"bad timezone", `"lang":"vi"`, map[string]string{"cf-timezone": "Mars/Base"}, iphoneUA, func(s sessRow) bool { return s.TZ == "" }},
	}
	for i, c := range cases {
		sid := sidN(100 + i)
		rr := beacon(h, fmt.Sprintf("198.51.100.%d", i+1), c.ua, c.hdr, `{"type":"page_view","path":"/","sid":"`+sid+`",`+c.field+`}`)
		if rr.Code != 204 {
			t.Errorf("%s: status=%d body=%s", c.name, rr.Code, rr.Body.String())
			continue
		}
		s, ok := session(t, st, sid)
		if !ok || !c.check(s) {
			t.Errorf("%s: session=%+v", c.name, s)
		}
	}
}

func TestBlockedIPDropsBeacon(t *testing.T) {
	d, st := testDeps(t, &fakeMailer{})
	h := New(d)
	if _, err := st.DB().Exec("INSERT INTO blocked_ips(ip,created_at,by) VALUES('203.0.113.66','2026-12-14T00:00:00Z','me@x.io')"); err != nil {
		t.Fatal(err)
	}
	ch, cancel, _ := d.Hub.Subscribe()
	defer cancel()
	if rr := beacon(h, "203.0.113.66", iphoneUA, hcmHeaders, `{"type":"page_view","path":"/","sid":"`+sidN(4)+`"}`); rr.Code != 204 {
		t.Fatalf("status=%d", rr.Code)
	}
	var events, sessions int
	st.DB().QueryRow("SELECT COUNT(*) FROM events").Scan(&events)
	st.DB().QueryRow("SELECT COUNT(*) FROM sessions").Scan(&sessions)
	if events != 0 || sessions != 0 {
		t.Fatalf("blocked beacon stored: events=%d sessions=%d", events, sessions)
	}
	select {
	case m := <-ch:
		t.Fatalf("blocked beacon published %+v", m)
	case <-time.After(100 * time.Millisecond):
	}
}

func TestEventsNeverStoreIP(t *testing.T) {
	h, st := newTestServer(t)
	beacon(h, "203.0.113.9", iphoneUA, hcmHeaders, `{"type":"page_view","path":"/","sid":"`+sidN(5)+`"}`)
	var n int
	st.DB().QueryRow("SELECT COUNT(*) FROM events WHERE type||path||meta||visitor_hash||sid LIKE '%203.0.113.9%'").Scan(&n)
	if n != 0 {
		t.Fatalf("IP found in events")
	}
}

func TestContactStoresSidAndRejectsBadSid(t *testing.T) {
	h, st, _ := newServer(t, &fakeMailer{})
	withSid := strings.Replace(good(), `{"idempotencyKey"`, `{"sid":"`+sidN(6)+`","idempotencyKey"`, 1)
	if rr := post(h, "k", withSid); rr.Code != 201 {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	var sid string
	var cust sql.NullInt64
	st.DB().QueryRow("SELECT sid, customer_id FROM contacts").Scan(&sid, &cust)
	if sid != sidN(6) || !cust.Valid {
		t.Fatalf("sid=%q customer=%v", sid, cust)
	}
	bad := strings.Replace(good(), `{"idempotencyKey"`, `{"sid":"abc","idempotencyKey"`, 1)
	if rr := post(h, "k", bad); rr.Code != 400 || !strings.Contains(rr.Body.String(), `"sid"`) {
		t.Fatalf("bad sid: %d %s", rr.Code, rr.Body.String())
	}
	_ = context.Background
}

func TestAdminActionsNeverStoreIPOrFullSid(t *testing.T) {
	d, st := testDeps(t, &fakeMailer{})
	h := New(d)
	ch, cancel, _ := d.Hub.Subscribe()
	defer cancel()
	sid := sidN(7)
	beacon(h, "203.0.113.9", iphoneUA, hcmHeaders, `{"type":"page_view","path":"/","sid":"`+sid+`"}`)
	if rr := adminDo(h, "POST", "/admin/v1/blocked-ips", `{"ip":"203.0.113.66"}`); rr.Code != 201 {
		t.Fatalf("block: %d", rr.Code)
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/blocked-ips/203.0.113.66", ""); rr.Code != 204 {
		t.Fatalf("unblock: %d", rr.Code)
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/sessions/"+sid, ""); rr.Code != 204 {
		t.Fatalf("delete session: %d", rr.Code)
	}
	var rows int
	st.DB().QueryRow("SELECT COUNT(*) FROM events WHERE type='admin_action'").Scan(&rows)
	var leaks int
	st.DB().QueryRow(`SELECT COUNT(*) FROM events WHERE type='admin_action' AND
		(path||meta LIKE '%203.0.113.%' OR path||meta LIKE '%'||?||'%')`, sid).Scan(&leaks)
	if rows != 3 || leaks != 0 {
		t.Fatalf("admin_action rows=%d leaking rows=%d", rows, leaks)
	}
	for {
		select {
		case m := <-ch:
			if s := fmt.Sprint(m); strings.Contains(s, "203.0.113.") || strings.Contains(s, sid) {
				t.Fatalf("SSE leaked: %s", s)
			}
		default:
			return
		}
	}
}
