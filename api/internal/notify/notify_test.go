package notify

import (
	"context"
	"errors"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/mail"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

type fake struct {
	err  error
	sent []mail.Message
}

func (f *fake) Send(_ context.Context, m mail.Message) error {
	if f.err != nil {
		return f.err
	}
	f.sent = append(f.sent, m)
	return nil
}

func TestContactMessageFormat(t *testing.T) {
	f := &fake{}
	c := store.Contact{ID: 7, Name: "Sỹ", Email: "s@x.io", ProjectType: "Full MVP", Budget: "$1k–3k", Timeline: "ASAP", Message: "hello"}
	if err := Contact(context.Background(), f, c); err != nil {
		t.Fatal(err)
	}
	m := f.sent[0]
	if m.Subject != "[neuro.dev] Full MVP — Sỹ" || m.ReplyTo != "s@x.io" || m.IdemKey != "contact-7" || !strings.Contains(m.Text, "hello") || !strings.Contains(m.Text, "$1k–3k") {
		t.Fatalf("msg=%+v", m)
	}
}

func TestRetryPending(t *testing.T) {
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	st.InsertContact(context.Background(), store.Contact{IdempotencyKey: "k", Name: "A", Email: "a@x.io", ProjectType: "Full MVP",
		Budget: "Not specified", Timeline: "Flexible", Message: "m", Source: "direct", CreatedAt: time.Now()})

	f := &fake{err: errors.New("down")}
	n, _ := RetryPending(context.Background(), st, f)
	if n != 0 {
		t.Fatalf("sent=%d while down", n)
	}
	if p, _ := st.PendingContacts(context.Background(), 10); len(p) != 1 {
		t.Fatalf("pending=%d, want 1", len(p))
	}
	f.err = nil
	n, _ = RetryPending(context.Background(), st, f)
	if n != 1 {
		t.Fatalf("sent=%d after recovery", n)
	}
	if p, _ := st.PendingContacts(context.Background(), 10); len(p) != 0 {
		t.Fatalf("pending=%d, want 0", len(p))
	}
}
