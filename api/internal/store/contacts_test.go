package store

import (
	"context"
	"testing"
	"time"
)

func sample(key string) Contact {
	return Contact{IdempotencyKey: key, Name: "A", Email: "a@x.io", ProjectType: "Full MVP",
		Budget: "Not specified", Timeline: "Flexible", Message: "hi", Source: "direct", CreatedAt: time.Now()}
}

func TestInsertContactIdempotent(t *testing.T) {
	s := open(t)
	id1, created1, err := s.InsertContact(context.Background(), sample("k1"))
	if err != nil || !created1 {
		t.Fatalf("first: %v %v", created1, err)
	}
	id2, created2, err := s.InsertContact(context.Background(), sample("k1"))
	if err != nil || created2 || id2 != id1 {
		t.Fatalf("second: id %d/%d created=%v err=%v", id1, id2, created2, err)
	}
	var n int
	s.DB().QueryRow("SELECT COUNT(*) FROM contacts").Scan(&n)
	if n != 1 {
		t.Fatalf("rows=%d", n)
	}
}

func TestPendingAndMarkNotified(t *testing.T) {
	s := open(t)
	id, _, _ := s.InsertContact(context.Background(), sample("k1"))
	p, _ := s.PendingContacts(context.Background(), 10)
	if len(p) != 1 || p[0].ID != id {
		t.Fatalf("pending=%+v", p)
	}
	if err := s.MarkNotified(context.Background(), id); err != nil {
		t.Fatal(err)
	}
	p, _ = s.PendingContacts(context.Background(), 10)
	if len(p) != 0 {
		t.Fatalf("pending after mark=%+v", p)
	}
}
