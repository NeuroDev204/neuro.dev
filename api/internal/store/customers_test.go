package store

import (
	"context"
	"errors"
	"testing"
	"time"
)

func contact(key, name, email, source string, at time.Time) Contact {
	return Contact{IdempotencyKey: key, Name: name, Email: email, ProjectType: "Full MVP", Budget: "Not specified",
		Timeline: "Flexible", Message: "hi", Source: source, CreatedAt: at}
}

func TestContactLinksCustomer(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	t0 := time.Date(2026, 12, 14, 10, 0, 0, 0, time.UTC)
	c1 := contact("k1", "An", "An@X.io", "direct", t0)
	c1.SID = "6f1c2a4e-1b2c-4d3e-8f90-000000000001"
	id1, _, err := s.InsertContact(ctx, c1)
	if err != nil {
		t.Fatal(err)
	}
	id2, _, _ := s.InsertContact(ctx, contact("k2", "An Nguyễn", "an@x.io ", "direct", t0.Add(time.Hour)))
	var n, cust1, cust2 int64
	var sid string
	s.DB().QueryRow("SELECT COUNT(*) FROM customers").Scan(&n)
	s.DB().QueryRow("SELECT customer_id, sid FROM contacts WHERE id=?", id1).Scan(&cust1, &sid)
	s.DB().QueryRow("SELECT customer_id FROM contacts WHERE id=?", id2).Scan(&cust2)
	if n != 1 || cust1 == 0 || cust1 != cust2 || sid != c1.SID {
		t.Fatalf("customers=%d cust1=%d cust2=%d sid=%q", n, cust1, cust2, sid)
	}
	var email, name, updated string
	s.DB().QueryRow("SELECT email, name, updated_at FROM customers WHERE id=?", cust1).Scan(&email, &name, &updated)
	if email != "an@x.io" || name != "An Nguyễn" || updated != "2026-12-14T11:00:00Z" {
		t.Fatalf("customer = %q %q %q", email, name, updated)
	}

	// duplicate idempotency key: customer untouched
	s.InsertContact(ctx, contact("k2", "Someone Else", "an@x.io", "direct", t0.Add(2*time.Hour)))
	s.DB().QueryRow("SELECT name FROM customers WHERE id=?", cust1).Scan(&name)
	if name != "An Nguyễn" {
		t.Fatalf("duplicate changed name to %q", name)
	}

	status := func(st string) {
		s.DB().Exec("UPDATE customers SET status=? WHERE id=?", st, cust1)
	}
	get := func() string {
		var st string
		s.DB().QueryRow("SELECT status FROM customers WHERE id=?", cust1).Scan(&st)
		return st
	}
	status("closed")
	s.InsertContact(ctx, contact("k3", "An", "an@x.io", "formspree-import", t0.Add(3*time.Hour)))
	if got := get(); got != "closed" {
		t.Errorf("import reopened a closed customer: %s", got)
	}
	s.InsertContact(ctx, contact("k4", "An", "an@x.io", "direct", t0.Add(4*time.Hour)))
	if got := get(); got != "new" {
		t.Errorf("closed + new direct message = %s, want new", got)
	}
	status("won")
	s.InsertContact(ctx, contact("k5", "An", "an@x.io", "direct", t0.Add(5*time.Hour)))
	if got := get(); got != "won" {
		t.Errorf("won + new message = %s, want won", got)
	}
}

func TestListCustomersByStatus(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	t0 := time.Date(2026, 12, 14, 10, 0, 0, 0, time.UTC)
	s.InsertContact(ctx, contact("k1", "An", "an@x.io", "direct", t0))
	s.InsertContact(ctx, contact("k2", "Bình", "binh@x.io", "direct", t0.Add(time.Hour)))
	s.InsertContact(ctx, contact("k3", "An", "an@x.io", "direct", t0.Add(2*time.Hour)))
	s.DB().Exec("UPDATE customers SET status='won' WHERE email='binh@x.io'")
	all, err := s.ListCustomers(ctx, "")
	if err != nil || len(all) != 2 || all[0].Email != "an@x.io" || all[0].Messages != 2 || !all[0].LastAt.Equal(t0.Add(2*time.Hour)) ||
		all[0].LastProjectType != "Full MVP" || all[0].LastSource != "direct" {
		t.Fatalf("all=%+v err=%v", all, err)
	}
	won, _ := s.ListCustomers(ctx, "won")
	if len(won) != 1 || won[0].Email != "binh@x.io" {
		t.Fatalf("won=%+v", won)
	}
}

func TestCustomerDetailMessagesNewestFirst(t *testing.T) {
	s := open(t)
	ctx := context.Background()
	t0 := time.Date(2026, 12, 14, 10, 0, 0, 0, time.UTC)
	s.InsertContact(ctx, contact("k1", "An", "an@x.io", "direct", t0))
	id2, _, _ := s.InsertContact(ctx, contact("k2", "An", "an@x.io", "direct", t0.Add(time.Hour)))
	s.MarkNotified(ctx, id2)
	var cid int64
	s.DB().QueryRow("SELECT id FROM customers").Scan(&cid)
	c, msgs, err := s.GetCustomer(ctx, cid)
	if err != nil || c.Messages != 2 || len(msgs) != 2 || msgs[0].ID != id2 || msgs[0].CustomerID != cid {
		t.Fatalf("c=%+v msgs=%+v err=%v", c, msgs, err)
	}
	if _, _, err := s.GetCustomer(ctx, 999); !errors.Is(err, ErrNotFound) {
		t.Fatalf("missing err=%v", err)
	}
	st, notes := "talking", "gọi lại thứ 2"
	upd, old, err := s.UpdateCustomer(ctx, cid, &st, &notes, t0.Add(2*time.Hour))
	if err != nil || old != "new" || upd.Status != "talking" || upd.Notes != notes {
		t.Fatalf("upd=%+v old=%q err=%v", upd, old, err)
	}
	if _, _, err := s.UpdateCustomer(ctx, 999, &st, nil, t0); !errors.Is(err, ErrNotFound) {
		t.Fatalf("update missing err=%v", err)
	}
	s.InsertEvent(ctx, Event{Type: "admin_action", Path: "/admin/v1/customers/1",
		Meta: `{"action":"customer.status","customer":` + "1" + `,"from":"new","to":"talking","by":"me@x.io"}`, CreatedAt: t0.Add(2 * time.Hour)})
	tl, err := s.CustomerTimeline(ctx, cid)
	if err != nil || len(tl) != 4 || tl[0].Kind != "message" || tl[0].Text != "Gửi tin nhắn: Full MVP" || tl[2].Kind != "notified" || tl[3].Kind != "status" || tl[3].Text != "new → talking" {
		t.Fatalf("timeline=%+v err=%v", tl, err)
	}
}
