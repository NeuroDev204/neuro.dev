package store

import (
	"context"
	"time"
)

type Event struct {
	Type, Path, Meta, VisitorHash, SID string
	CreatedAt                          time.Time
}

func (s *Store) InsertEvent(ctx context.Context, e Event) error {
	if e.Meta == "" {
		e.Meta = "{}"
	}
	_, err := s.db.ExecContext(ctx,
		"INSERT INTO events(type,path,meta,visitor_hash,sid,created_at) VALUES(?,?,?,?,?,?)",
		e.Type, e.Path, e.Meta, e.VisitorHash, e.SID, e.CreatedAt.UTC().Format(time.RFC3339))
	return err
}

func (s *Store) CountSince(ctx context.Context, typ string, since time.Time) (int, error) {
	var n int
	err := s.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM events WHERE type=? AND created_at>=?",
		typ, since.UTC().Format(time.RFC3339)).Scan(&n)
	return n, err
}

func (s *Store) PruneEvents(ctx context.Context, typ string, before time.Time) (int64, error) {
	res, err := s.db.ExecContext(ctx, "DELETE FROM events WHERE type=? AND created_at<?",
		typ, before.UTC().Format(time.RFC3339))
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

type TodayCounts struct {
	PageViews     int `json:"pageViews"`
	ContactClicks int `json:"contactClicks"`
	Errors        int `json:"errors"`
	Contacts      int `json:"contacts"`
	UnsentEmails  int `json:"-"` // all-time backlog, reported beside "today" rather than inside it
}

// CountsSince counts events and contacts created at or after since.
// UnsentEmails ignores since: any contact still waiting for its email matters.
func (s *Store) CountsSince(ctx context.Context, since time.Time) (TodayCounts, error) {
	return s.CountsBetween(ctx, since, time.Date(9999, 1, 1, 0, 0, 0, 0, time.UTC))
}

// CountsBetween counts events and contacts created in [from, to).
func (s *Store) CountsBetween(ctx context.Context, from, to time.Time) (TodayCounts, error) {
	var c TodayCounts
	cut, end := from.UTC().Format(time.RFC3339), to.UTC().Format(time.RFC3339)
	rows, err := s.db.QueryContext(ctx, "SELECT type, COUNT(*) FROM events WHERE created_at>=? AND created_at<? GROUP BY type", cut, end)
	if err != nil {
		return c, err
	}
	defer rows.Close()
	for rows.Next() {
		var typ string
		var n int
		if err := rows.Scan(&typ, &n); err != nil {
			return c, err
		}
		switch typ {
		case "page_view":
			c.PageViews = n
		case "contact_click":
			c.ContactClicks = n
		case "error":
			c.Errors = n
		}
	}
	if err := rows.Err(); err != nil {
		return c, err
	}
	if err := s.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM contacts WHERE created_at>=? AND created_at<?", cut, end).Scan(&c.Contacts); err != nil {
		return c, err
	}
	err = s.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM contacts WHERE notified=0").Scan(&c.UnsentEmails)
	return c, err
}

// OnlineNow counts human sessions seen at or after since.
func (s *Store) OnlineNow(ctx context.Context, since time.Time) (int, error) {
	var n int
	err := s.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM sessions WHERE bot=0 AND last_seen>=?", since.UTC().Format(time.RFC3339)).Scan(&n)
	return n, err
}

// ContactSources counts all messages per source; the three known sources are always present.
func (s *Store) ContactSources(ctx context.Context) (map[string]int, error) {
	out := map[string]int{"direct": 0, "fallback-import": 0, "formspree-import": 0}
	rows, err := s.db.QueryContext(ctx, "SELECT source, COUNT(*) FROM contacts GROUP BY source")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var src string
		var n int
		if err := rows.Scan(&src, &n); err != nil {
			return nil, err
		}
		out[src] = n
	}
	return out, rows.Err()
}
