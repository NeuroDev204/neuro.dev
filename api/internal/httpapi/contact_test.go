package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/mail"
)

type fakeMailer struct {
	err   error
	block bool // wait until the context ends, like a hung mail service
	sent  []mail.Message
}

func (f *fakeMailer) Send(ctx context.Context, m mail.Message) error {
	if f.block {
		<-ctx.Done()
		return ctx.Err()
	}
	if f.err != nil {
		return f.err
	}
	f.sent = append(f.sent, m)
	return nil
}

const goodKey = "123e4567-e89b-42d3-a456-426614174000"

func body(key, name, email, ptype, budget, msg string) string {
	return `{"idempotencyKey":"` + key + `","name":"` + name + `","email":"` + email + `","projectType":"` + ptype +
		`","budget":"` + budget + `","timeline":"Flexible","message":"` + msg + `"}`
}

func good() string {
	return body(goodKey, "Phạm Văn Sỹ 🚀", "sy@example.com", "Full MVP", "$1k–3k", "Xin chào")
}

func post(h http.Handler, key, b string) *httptest.ResponseRecorder {
	req := httptest.NewRequest("POST", "/v1/contact", strings.NewReader(b))
	if key != "" {
		req.Header.Set("X-Api-Key", key)
	}
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

func TestContactRequiresAPIKey(t *testing.T) {
	h, _, _ := newServer(t, &fakeMailer{})
	if rr := post(h, "", good()); rr.Code != 401 {
		t.Errorf("no key: %d", rr.Code)
	}
	if rr := post(h, "wrong", good()); rr.Code != 401 {
		t.Errorf("wrong key: %d", rr.Code)
	}
}

func TestContactCreated(t *testing.T) {
	h, _, m := newServer(t, &fakeMailer{})
	rr := post(h, "k", good())
	if rr.Code != 201 || strings.TrimSpace(rr.Body.String()) != `{"id":1}` {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	if len(m.sent) != 1 || m.sent[0].ReplyTo != "sy@example.com" {
		t.Fatalf("sent=%+v", m.sent)
	}
}

func TestContactDuplicateKey(t *testing.T) {
	h, _, m := newServer(t, &fakeMailer{})
	post(h, "k", good())
	rr := post(h, "k", good())
	if rr.Code != 200 || strings.TrimSpace(rr.Body.String()) != `{"duplicate":true,"id":1}` {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	if len(m.sent) != 1 {
		t.Fatalf("mails=%d, want 1", len(m.sent))
	}
}

func TestContactMailFailureStillSaved(t *testing.T) {
	h, st, _ := newServer(t, &fakeMailer{err: errors.New("resend down")})
	if rr := post(h, "k", good()); rr.Code != 201 {
		t.Fatalf("status=%d", rr.Code)
	}
	p, _ := st.PendingContacts(context.Background(), 10)
	if len(p) != 1 {
		t.Fatalf("pending=%d, want 1", len(p))
	}
}

func TestContactValidation(t *testing.T) {
	h, _, _ := newServer(t, &fakeMailer{})
	cases := []struct {
		name string
		body string
		code int
		err  string
	}{
		{"bad json", "{nope", 400, "invalid_json"},
		{"too big", strings.Repeat("x", 17*1024), 413, "too_large"},
		{"bad email", body(goodKey, "A", "abc", "Full MVP", "Not specified", "m"), 400, "email"},
		{"empty name", body(goodKey, "", "a@x.io", "Full MVP", "Not specified", "m"), 400, "name"},
		{"long name", body(goodKey, strings.Repeat("é", 101), "a@x.io", "Full MVP", "Not specified", "m"), 400, "name"},
		{"long message", body(goodKey, "A", "a@x.io", "Full MVP", "Not specified", strings.Repeat("ế", 5001)), 400, "message"},
		{"bad project type", body(goodKey, "A", "a@x.io", "Other", "Not specified", "m"), 400, "projectType"},
		{"bad budget", body(goodKey, "A", "a@x.io", "Full MVP", "1M", "m"), 400, "budget"},
		{"bad key", body("not-a-uuid", "A", "a@x.io", "Full MVP", "Not specified", "m"), 400, "idempotencyKey"},
		{"unicode name ok", body(goodKey, "Phạm Văn Sỹ 🚀", "a@x.io", "Full MVP", "Not specified", "m"), 201, ""},
	}
	for _, c := range cases {
		rr := post(h, "k", c.body)
		if rr.Code != c.code {
			t.Errorf("%s: status=%d want %d (%s)", c.name, rr.Code, c.code, rr.Body.String())
			continue
		}
		if c.err != "" && !strings.Contains(rr.Body.String(), `"`+c.err+`"`) {
			t.Errorf("%s: body=%s want error %q", c.name, rr.Body.String(), c.err)
		}
	}
}

func TestContactSlowMailDoesNotBlockResponse(t *testing.T) {
	old := mailTimeout
	mailTimeout = 50 * time.Millisecond
	defer func() { mailTimeout = old }()
	h, st, _ := newServer(t, &fakeMailer{block: true})
	start := time.Now()
	rr := post(h, "k", good())
	if rr.Code != 201 || time.Since(start) > time.Second {
		t.Fatalf("status=%d after %v", rr.Code, time.Since(start))
	}
	if p, _ := st.PendingContacts(context.Background(), 10); len(p) != 1 {
		t.Fatalf("pending=%d, want 1 (retry loop will resend)", len(p))
	}
}
