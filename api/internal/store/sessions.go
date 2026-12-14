package store

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"
)

// SessionHit is one beacon event seen for a session. The first hit of a sid fills every field;
// later hits only move last_seen forward and count page views.
type SessionHit struct {
	SID                                                    string
	At                                                     time.Time
	IP, UA, Country, Region, City, TZ, Device, OS, Browser string
	Referrer, Landing, Screen, Lang                        string
	Lat, Lon                                               *float64
	Bot, PageView                                          bool
}

func (s *Store) TouchSession(ctx context.Context, h SessionHit) error {
	at := h.At.UTC().Format(time.RFC3339)
	_, err := s.db.ExecContext(ctx, `INSERT INTO sessions
		(sid,first_seen,last_seen,ip,ua,country,region,city,tz,lat,lon,device,os,browser,bot,referrer,landing,screen,lang,page_views)
		VALUES(?,?,?,NULLIF(?,''),NULLIF(?,''),?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
		ON CONFLICT(sid) DO UPDATE SET last_seen=max(last_seen, excluded.last_seen), page_views=page_views+excluded.page_views`,
		h.SID, at, at, h.IP, h.UA, h.Country, h.Region, h.City, h.TZ, h.Lat, h.Lon, h.Device, h.OS, h.Browser, b2i(h.Bot),
		h.Referrer, h.Landing, h.Screen, h.Lang, b2i(h.PageView))
	return err
}

func (s *Store) IsBlocked(ctx context.Context, ip string) (bool, error) {
	var n int
	err := s.db.QueryRowContext(ctx, "SELECT EXISTS(SELECT 1 FROM blocked_ips WHERE ip=?)", ip).Scan(&n)
	return n == 1, err
}

type Session struct {
	SID             string    `json:"sid"`
	FirstSeen       time.Time `json:"firstSeen"`
	LastSeen        time.Time `json:"lastSeen"`
	IP              string    `json:"ip"` // "" once forgotten
	UA              string    `json:"ua"`
	Country         string    `json:"country"`
	Region          string    `json:"region"`
	City            string    `json:"city"`
	TZ              string    `json:"tz"`
	Lat             *float64  `json:"lat"`
	Lon             *float64  `json:"lon"`
	Device          string    `json:"device"`
	OS              string    `json:"os"`
	Browser         string    `json:"browser"`
	Referrer        string    `json:"referrer"`
	Landing         string    `json:"landing"`
	Screen          string    `json:"screen"`
	Lang            string    `json:"lang"`
	Bot             bool      `json:"bot"`
	PageViews       int       `json:"pageViews"`
	DurationSeconds int       `json:"durationSeconds"`
}

const sessionCols = `sid,first_seen,last_seen,COALESCE(ip,''),COALESCE(ua,''),country,region,city,tz,lat,lon,
	device,os,browser,referrer,landing,screen,lang,bot,page_views`

type sessionScanner interface{ Scan(...any) error }

func scanSession(r sessionScanner) (Session, error) {
	var x Session
	var first, last string
	var lat, lon sql.NullFloat64
	var bot int
	err := r.Scan(&x.SID, &first, &last, &x.IP, &x.UA, &x.Country, &x.Region, &x.City, &x.TZ, &lat, &lon,
		&x.Device, &x.OS, &x.Browser, &x.Referrer, &x.Landing, &x.Screen, &x.Lang, &bot, &x.PageViews)
	if err != nil {
		return x, err
	}
	x.FirstSeen, _ = time.Parse(time.RFC3339, first)
	x.LastSeen, _ = time.Parse(time.RFC3339, last)
	x.DurationSeconds = int(x.LastSeen.Sub(x.FirstSeen).Seconds())
	if lat.Valid {
		x.Lat = &lat.Float64
	}
	if lon.Valid {
		x.Lon = &lon.Float64
	}
	x.Bot = bot == 1
	return x, nil
}

// SessionFilter: Kind is all, vn, world (known country other than VN), mobile or bot.
// Before/BeforeSID is the (last_seen, sid) of the last row already shown.
type SessionFilter struct {
	Kind      string
	Before    time.Time
	BeforeSID string
	Limit     int
}

var sessionKinds = map[string]string{
	"": "1=1", "all": "1=1", "vn": "country='VN'", "world": "country<>'' AND country<>'VN'",
	"mobile": "device='mobile'", "bot": "bot=1",
}

func ValidSessionKind(k string) bool { _, ok := sessionKinds[k]; return ok }

func (s *Store) ListSessions(ctx context.Context, f SessionFilter) ([]Session, error) {
	where, ok := sessionKinds[f.Kind]
	if !ok {
		return nil, fmt.Errorf("unknown session filter %q", f.Kind)
	}
	args := []any{}
	if !f.Before.IsZero() {
		b := f.Before.UTC().Format(time.RFC3339)
		where += " AND (last_seen < ? OR (last_seen = ? AND sid < ?))"
		args = append(args, b, b, f.BeforeSID)
	}
	args = append(args, f.Limit)
	rows, err := s.db.QueryContext(ctx, "SELECT "+sessionCols+" FROM sessions WHERE "+where+" ORDER BY last_seen DESC, sid DESC LIMIT ?", args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Session{}
	for rows.Next() {
		x, err := scanSession(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, x)
	}
	return out, rows.Err()
}

// PageHit is one page view in a session; Seconds is the time until the next page view (nil for the last).
type PageHit struct {
	Path    string    `json:"path"`
	At      time.Time `json:"at"`
	Seconds *int      `json:"seconds"`
}

// GetSession returns the session, its page views and the customer who sent the contact form from it, if any.
func (s *Store) GetSession(ctx context.Context, sid string) (Session, []PageHit, *int64, error) {
	x, err := scanSession(s.db.QueryRowContext(ctx, "SELECT "+sessionCols+" FROM sessions WHERE sid=?", sid))
	if errors.Is(err, sql.ErrNoRows) {
		return x, nil, nil, ErrNotFound
	}
	if err != nil {
		return x, nil, nil, err
	}
	rows, err := s.db.QueryContext(ctx, "SELECT path, created_at FROM events WHERE sid=? AND type='page_view' ORDER BY created_at, id", sid)
	if err != nil {
		return x, nil, nil, err
	}
	defer rows.Close()
	pages := []PageHit{}
	for rows.Next() {
		var p PageHit
		var ts string
		if err := rows.Scan(&p.Path, &ts); err != nil {
			return x, nil, nil, err
		}
		p.At, _ = time.Parse(time.RFC3339, ts)
		if n := len(pages); n > 0 {
			sec := int(p.At.Sub(pages[n-1].At).Seconds())
			pages[n-1].Seconds = &sec
		}
		pages = append(pages, p)
	}
	if err := rows.Err(); err != nil {
		return x, nil, nil, err
	}
	var cust sql.NullInt64
	err = s.db.QueryRowContext(ctx, "SELECT customer_id FROM contacts WHERE sid=? AND customer_id IS NOT NULL ORDER BY id DESC LIMIT 1", sid).Scan(&cust)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return x, nil, nil, err
	}
	if cust.Valid {
		return x, pages, &cust.Int64, nil
	}
	return x, pages, nil, nil
}

// DeleteSession erases a session and its events; contact messages stay but lose the link.
func (s *Store) DeleteSession(ctx context.Context, sid string) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	res, err := tx.ExecContext(ctx, "DELETE FROM sessions WHERE sid=?", sid)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	if _, err := tx.ExecContext(ctx, "DELETE FROM events WHERE sid=?", sid); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, "UPDATE contacts SET sid='' WHERE sid=?", sid); err != nil {
		return err
	}
	return tx.Commit()
}

type Tally struct {
	Label string `json:"label"`
	Count int    `json:"count"`
}

type SessionSummary struct {
	Total     int     `json:"total"`
	Humans    int     `json:"humans"`
	Countries []Tally `json:"countries"`
	Devices   []Tally `json:"devices"`
	Browsers  []Tally `json:"browsers"`
	Referrers []Tally `json:"referrers"`
}

func (s *Store) SummarizeSessions(ctx context.Context, since time.Time) (SessionSummary, error) {
	var sum SessionSummary
	cut := since.UTC().Format(time.RFC3339)
	if err := s.db.QueryRowContext(ctx, "SELECT COUNT(*), COALESCE(SUM(bot=0),0) FROM sessions WHERE last_seen>=?", cut).Scan(&sum.Total, &sum.Humans); err != nil {
		return sum, err
	}
	top := func(expr string) ([]Tally, error) {
		rows, err := s.db.QueryContext(ctx, "SELECT "+expr+" AS label, COUNT(*) AS n FROM sessions WHERE last_seen>=? GROUP BY label ORDER BY n DESC, label LIMIT 5", cut)
		if err != nil {
			return nil, err
		}
		defer rows.Close()
		out := []Tally{}
		for rows.Next() {
			var t Tally
			if err := rows.Scan(&t.Label, &t.Count); err != nil {
				return nil, err
			}
			out = append(out, t)
		}
		return out, rows.Err()
	}
	var err error
	if sum.Countries, err = top("CASE WHEN city<>'' AND country<>'' THEN city||', '||country ELSE country END"); err != nil {
		return sum, err
	}
	if sum.Devices, err = top("device"); err != nil {
		return sum, err
	}
	if sum.Browsers, err = top("browser"); err != nil {
		return sum, err
	}
	sum.Referrers, err = top("referrer")
	return sum, err
}

// ForgetIPs erases raw IP and User-Agent from sessions last seen before the cut-off.
func (s *Store) ForgetIPs(ctx context.Context, before time.Time) (int64, error) {
	res, err := s.db.ExecContext(ctx, "UPDATE sessions SET ip=NULL, ua=NULL WHERE last_seen<? AND (ip IS NOT NULL OR ua IS NOT NULL)",
		before.UTC().Format(time.RFC3339))
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

func (s *Store) PruneSessions(ctx context.Context, before time.Time) (int64, error) {
	res, err := s.db.ExecContext(ctx, "DELETE FROM sessions WHERE last_seen<?", before.UTC().Format(time.RFC3339))
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

type Blocked struct {
	IP        string    `json:"ip"`
	By        string    `json:"by"`
	CreatedAt time.Time `json:"createdAt"`
}

func (s *Store) BlockIP(ctx context.Context, ip, by string, now time.Time) error {
	_, err := s.db.ExecContext(ctx, "INSERT INTO blocked_ips(ip,created_at,by) VALUES(?,?,?) ON CONFLICT(ip) DO NOTHING",
		ip, now.UTC().Format(time.RFC3339), by)
	return err
}

func (s *Store) UnblockIP(ctx context.Context, ip string) error {
	res, err := s.db.ExecContext(ctx, "DELETE FROM blocked_ips WHERE ip=?", ip)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

func (s *Store) ListBlocked(ctx context.Context) ([]Blocked, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT ip, by, created_at FROM blocked_ips ORDER BY created_at DESC, ip")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Blocked{}
	for rows.Next() {
		var b Blocked
		var ts string
		if err := rows.Scan(&b.IP, &b.By, &ts); err != nil {
			return nil, err
		}
		b.CreatedAt, _ = time.Parse(time.RFC3339, ts)
		out = append(out, b)
	}
	return out, rows.Err()
}
