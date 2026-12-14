package store

import (
	"context"
	"database/sql"
	"strings"
	"time"
)

type DayCount struct {
	Date  string `json:"date"`
	Count int    `json:"count"`
}

// DailyCounts returns exactly days entries ending on now's date in loc, zero-filled.
// shortcut: bucketed in Go, fine below ~100k events in range; move to SQL if it grows
func (s *Store) DailyCounts(ctx context.Context, typ string, days int, now time.Time, loc *time.Location) ([]DayCount, error) {
	local := now.In(loc)
	today := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, loc)
	start := today.AddDate(0, 0, -(days - 1))
	rows, err := s.db.QueryContext(ctx, "SELECT created_at FROM events WHERE type=? AND created_at>=?",
		typ, start.UTC().Format(time.RFC3339))
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	counts := map[string]int{}
	for rows.Next() {
		var ts string
		if err := rows.Scan(&ts); err != nil {
			return nil, err
		}
		if t, err := time.Parse(time.RFC3339, ts); err == nil {
			counts[t.In(loc).Format("2006-01-02")]++
		}
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	out := make([]DayCount, days)
	for i := range out {
		d := start.AddDate(0, 0, i).Format("2006-01-02")
		out[i] = DayCount{Date: d, Count: counts[d]}
	}
	return out, nil
}

type PathCount struct {
	Path  string `json:"path"`
	Count int    `json:"count"`
}

// TopPaths counts page views per path, ignoring any ?query so personal data in URLs never shows up.
func (s *Store) TopPaths(ctx context.Context, since time.Time, limit int) ([]PathCount, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT p, COUNT(*) AS n FROM (
		SELECT CASE WHEN instr(path,'?')>0 THEN substr(path,1,instr(path,'?')-1) ELSE path END AS p
		FROM events WHERE type='page_view' AND created_at>=?) GROUP BY p ORDER BY n DESC, p LIMIT ?`,
		since.UTC().Format(time.RFC3339), limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []PathCount{}
	for rows.Next() {
		var p PathCount
		if err := rows.Scan(&p.Path, &p.Count); err != nil {
			return nil, err
		}
		out = append(out, p)
	}
	return out, rows.Err()
}

type EventRow struct {
	ID        int64     `json:"id"`
	Type      string    `json:"type"`
	Path      string    `json:"path"`
	Meta      string    `json:"meta"`
	CreatedAt time.Time `json:"createdAt"`
}

// ListEvents returns newest-first; typ "" means all types, beforeID 0 means from the newest.
func (s *Store) ListEvents(ctx context.Context, typ string, limit int, beforeID int64) ([]EventRow, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT id,type,path,meta,created_at FROM events
		WHERE (?1='' OR type=?1) AND (?2=0 OR id<?2) ORDER BY id DESC LIMIT ?3`, typ, beforeID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []EventRow{}
	for rows.Next() {
		var e EventRow
		var ts string
		if err := rows.Scan(&e.ID, &e.Type, &e.Path, &e.Meta, &ts); err != nil {
			return nil, err
		}
		e.CreatedAt, _ = time.Parse(time.RFC3339, ts)
		out = append(out, e)
	}
	return out, rows.Err()
}

type ProjectStat struct {
	Views  []int `json:"views"`
	Clicks int   `json:"clicks"`
}

// ProjectStats returns, for every project (drafts too), daily views of /projects/<slug> over the last
// days days ending on now's date in loc (oldest first, zero-filled) and project_click events in that window.
// shortcut: views bucketed in Go like DailyCounts; move to SQL if page_view rows in range pass ~100k
func (s *Store) ProjectStats(ctx context.Context, days int, now time.Time, loc *time.Location) (map[string]ProjectStat, error) {
	local := now.In(loc)
	start := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, loc).AddDate(0, 0, -(days - 1))
	cut := start.UTC().Format(time.RFC3339)
	out := map[string]ProjectStat{}
	slugs, err := s.db.QueryContext(ctx, "SELECT slug FROM projects")
	if err != nil {
		return nil, err
	}
	for slugs.Next() {
		var slug string
		if err := slugs.Scan(&slug); err != nil {
			slugs.Close()
			return nil, err
		}
		out[slug] = ProjectStat{Views: make([]int, days)}
	}
	slugs.Close()
	if err := slugs.Err(); err != nil {
		return nil, err
	}
	rows, err := s.db.QueryContext(ctx, "SELECT path, created_at FROM events WHERE type='page_view' AND created_at>=? AND path LIKE '/projects/%'", cut)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var path, ts string
		if err := rows.Scan(&path, &ts); err != nil {
			return nil, err
		}
		slug, _, _ := strings.Cut(strings.TrimPrefix(path, "/projects/"), "?")
		st, ok := out[slug]
		t, err := time.Parse(time.RFC3339, ts)
		if !ok || err != nil {
			continue
		}
		tl := t.In(loc)
		day := int(time.Date(tl.Year(), tl.Month(), tl.Day(), 0, 0, 0, 0, loc).Sub(start).Hours()+12) / 24 // +12h absorbs DST shifts
		if day >= 0 && day < days {
			st.Views[day]++
		}
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	clicks, err := s.db.QueryContext(ctx, `SELECT json_extract(meta,'$.slug'), COUNT(*) FROM events
		WHERE type='project_click' AND created_at>=? AND json_valid(meta) GROUP BY 1`, cut)
	if err != nil {
		return nil, err
	}
	defer clicks.Close()
	for clicks.Next() {
		var slug sql.NullString
		var n int
		if err := clicks.Scan(&slug, &n); err != nil {
			return nil, err
		}
		if st, ok := out[slug.String]; ok {
			st.Clicks = n
			out[slug.String] = st
		}
	}
	return out, clicks.Err()
}
