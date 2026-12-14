package store

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

type Customer struct {
	ID              int64     `json:"id"`
	Email           string    `json:"email"`
	Name            string    `json:"name"`
	Status          string    `json:"status"`
	Notes           string    `json:"notes"`
	CreatedAt       time.Time `json:"createdAt"`
	UpdatedAt       time.Time `json:"updatedAt"`
	Messages        int       `json:"messages"`
	LastAt          time.Time `json:"lastAt"`
	LastProjectType string    `json:"lastProjectType"`
	LastBudget      string    `json:"lastBudget"`
	LastSource      string    `json:"lastSource"`
}

const customerSelect = `SELECT c.id,c.email,c.name,c.status,c.notes,c.created_at,c.updated_at,
	(SELECT COUNT(*) FROM contacts WHERE customer_id=c.id),
	COALESCE(l.created_at,''),COALESCE(l.project_type,''),COALESCE(l.budget,''),COALESCE(l.source,'')
	FROM customers c LEFT JOIN contacts l
	ON l.id=(SELECT id FROM contacts WHERE customer_id=c.id ORDER BY created_at DESC, id DESC LIMIT 1)`

func scanCustomer(r sessionScanner) (Customer, error) {
	var c Customer
	var created, updated, last string
	err := r.Scan(&c.ID, &c.Email, &c.Name, &c.Status, &c.Notes, &created, &updated, &c.Messages, &last, &c.LastProjectType, &c.LastBudget, &c.LastSource)
	c.CreatedAt, _ = time.Parse(time.RFC3339, created)
	c.UpdatedAt, _ = time.Parse(time.RFC3339, updated)
	c.LastAt, _ = time.Parse(time.RFC3339, last)
	return c, err
}

// ListCustomers returns up to 500 customers, most recently active first; status "" means all.
func (s *Store) ListCustomers(ctx context.Context, status string) ([]Customer, error) {
	rows, err := s.db.QueryContext(ctx, customerSelect+" WHERE ?1='' OR c.status=?1 ORDER BY c.updated_at DESC, c.id DESC LIMIT 500", status)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Customer{}
	for rows.Next() {
		c, err := scanCustomer(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// GetCustomer returns the customer and their messages, newest first.
func (s *Store) GetCustomer(ctx context.Context, id int64) (Customer, []Contact, error) {
	c, err := scanCustomer(s.db.QueryRowContext(ctx, customerSelect+" WHERE c.id=?", id))
	if errors.Is(err, sql.ErrNoRows) {
		return c, nil, ErrNotFound
	}
	if err != nil {
		return c, nil, err
	}
	msgs, err := s.queryContacts(ctx, "WHERE customer_id=? ORDER BY created_at DESC, id DESC", id)
	return c, msgs, err
}

// UpdateCustomer changes status and/or notes (nil leaves a field alone) and returns the new row and the old status.
func (s *Store) UpdateCustomer(ctx context.Context, id int64, status, notes *string, now time.Time) (Customer, string, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return Customer{}, "", err
	}
	defer tx.Rollback()
	var old string
	if err := tx.QueryRowContext(ctx, "SELECT status FROM customers WHERE id=?", id).Scan(&old); errors.Is(err, sql.ErrNoRows) {
		return Customer{}, "", ErrNotFound
	} else if err != nil {
		return Customer{}, "", err
	}
	if _, err := tx.ExecContext(ctx, "UPDATE customers SET status=COALESCE(?,status), notes=COALESCE(?,notes), updated_at=? WHERE id=?",
		status, notes, now.UTC().Format(time.RFC3339), id); err != nil {
		return Customer{}, "", err
	}
	if err := tx.Commit(); err != nil {
		return Customer{}, "", err
	}
	c, _, err := s.GetCustomer(ctx, id)
	return c, old, err
}

type TimelineItem struct {
	At   time.Time `json:"at"`
	Kind string    `json:"kind"` // message | notified | status
	Text string    `json:"text"`
}

// CustomerTimeline lists messages, sent notifications and status changes, oldest first.
func (s *Store) CustomerTimeline(ctx context.Context, id int64) ([]TimelineItem, error) {
	rows, err := s.db.QueryContext(ctx, `
		SELECT created_at, 0, 'message', 'Gửi tin nhắn: '||project_type FROM contacts WHERE customer_id=?1
		UNION ALL
		SELECT created_at, 1, 'notified', 'Đã gửi email báo' FROM contacts WHERE customer_id=?1 AND notified=1
		UNION ALL
		SELECT created_at, 2, 'status', json_extract(meta,'$.from')||' → '||json_extract(meta,'$.to') FROM events
			WHERE type='admin_action' AND json_valid(meta) AND json_extract(meta,'$.action')='customer.status' AND json_extract(meta,'$.customer')=?1
		ORDER BY 1, 2`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []TimelineItem{}
	for rows.Next() {
		var it TimelineItem
		var ts string
		var order int
		if err := rows.Scan(&ts, &order, &it.Kind, &it.Text); err != nil {
			return nil, err
		}
		it.At, _ = time.Parse(time.RFC3339, ts)
		out = append(out, it)
	}
	return out, rows.Err()
}
