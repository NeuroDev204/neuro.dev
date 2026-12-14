package store

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"
)

type Contact struct {
	ID                                                                  int64
	IdempotencyKey, Name, Email, ProjectType, Budget, Timeline, Message string
	Source, SID                                                         string
	CustomerID                                                          int64
	Notified                                                            bool
	CreatedAt                                                           time.Time
}

// InsertContact stores c and links it to the customer with the same lowercased email, creating one if needed.
// A repeated IdempotencyKey returns the first row's id with created=false and touches nothing.
// A new direct message reopens a closed customer; imported history never changes a status.
func (s *Store) InsertContact(ctx context.Context, c Contact) (id int64, created bool, err error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return 0, false, err
	}
	defer tx.Rollback()
	err = tx.QueryRowContext(ctx, "SELECT id FROM contacts WHERE idempotency_key=?", c.IdempotencyKey).Scan(&id)
	if err == nil {
		return id, false, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return 0, false, err
	}
	ts := c.CreatedAt.UTC().Format(time.RFC3339)
	var custID int64
	err = tx.QueryRowContext(ctx, `INSERT INTO customers(email,name,created_at,updated_at) VALUES(?1,?2,?3,?3)
		ON CONFLICT(email) DO UPDATE SET
			name = CASE WHEN excluded.updated_at >= updated_at THEN excluded.name ELSE name END,
			updated_at = max(updated_at, excluded.updated_at),
			status = CASE WHEN ?4 = 1 AND status = 'closed' THEN 'new' ELSE status END
		RETURNING id`, strings.ToLower(strings.TrimSpace(c.Email)), c.Name, ts, b2i(c.Source == "direct")).Scan(&custID)
	if err != nil {
		return 0, false, err
	}
	res, err := tx.ExecContext(ctx, `INSERT INTO contacts
		(idempotency_key,name,email,project_type,budget,timeline,message,source,notified,created_at,customer_id,sid)
		VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
		c.IdempotencyKey, c.Name, c.Email, c.ProjectType, c.Budget, c.Timeline, c.Message, c.Source, b2i(c.Notified), ts, custID, c.SID)
	if err != nil {
		return 0, false, err
	}
	id, _ = res.LastInsertId()
	return id, true, tx.Commit()
}

func (s *Store) PendingContacts(ctx context.Context, limit int) ([]Contact, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT id,idempotency_key,name,email,project_type,budget,timeline,message,source,created_at
		FROM contacts WHERE notified=0 ORDER BY id LIMIT ?`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Contact
	for rows.Next() {
		var c Contact
		var ts string
		if err := rows.Scan(&c.ID, &c.IdempotencyKey, &c.Name, &c.Email, &c.ProjectType, &c.Budget, &c.Timeline, &c.Message, &c.Source, &ts); err != nil {
			return nil, err
		}
		c.CreatedAt, _ = time.Parse(time.RFC3339, ts)
		out = append(out, c)
	}
	return out, rows.Err()
}

func (s *Store) MarkNotified(ctx context.Context, id int64) error {
	_, err := s.db.ExecContext(ctx, "UPDATE contacts SET notified=1 WHERE id=?", id)
	return err
}

// ListContacts returns newest-first; beforeID 0 means from the newest.
func (s *Store) ListContacts(ctx context.Context, limit int, beforeID int64) ([]Contact, error) {
	return s.queryContacts(ctx, "WHERE (?1=0 OR id<?1) ORDER BY id DESC LIMIT ?2", beforeID, limit)
}

func (s *Store) queryContacts(ctx context.Context, tail string, args ...any) ([]Contact, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT id,idempotency_key,name,email,project_type,budget,timeline,message,source,notified,created_at,
		COALESCE(customer_id,0),sid FROM contacts `+tail, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Contact{}
	for rows.Next() {
		var c Contact
		var ts string
		var notified int
		if err := rows.Scan(&c.ID, &c.IdempotencyKey, &c.Name, &c.Email, &c.ProjectType, &c.Budget, &c.Timeline, &c.Message, &c.Source, &notified, &ts,
			&c.CustomerID, &c.SID); err != nil {
			return nil, err
		}
		c.Notified = notified == 1
		c.CreatedAt, _ = time.Parse(time.RFC3339, ts)
		out = append(out, c)
	}
	return out, rows.Err()
}
