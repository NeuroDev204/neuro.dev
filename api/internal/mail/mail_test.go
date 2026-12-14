package mail

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestResendMailerSendsJSON(t *testing.T) {
	var gotAuth, gotIdem string
	var body map[string]any
	status := 200
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		gotIdem = r.Header.Get("Idempotency-Key")
		b, _ := io.ReadAll(r.Body)
		json.Unmarshal(b, &body)
		if r.URL.Path != "/emails" || r.Method != "POST" {
			t.Errorf("%s %s", r.Method, r.URL.Path)
		}
		w.WriteHeader(status)
	}))
	defer srv.Close()
	m := ResendMailer{APIKey: "key", From: "a@x.io", To: "me@x.io", BaseURL: srv.URL, Client: srv.Client()}
	if err := m.Send(context.Background(), Message{Subject: "s", Text: "t", ReplyTo: "u@y.io", IdemKey: "contact-7"}); err != nil {
		t.Fatal(err)
	}
	if gotIdem != "contact-7" {
		t.Fatalf("Idempotency-Key=%q, want contact-7", gotIdem)
	}
	if gotAuth != "Bearer key" || body["reply_to"] != "u@y.io" || body["subject"] != "s" {
		t.Fatalf("auth=%q body=%v", gotAuth, body)
	}
	status = 500
	if err := m.Send(context.Background(), Message{Subject: "s"}); err == nil {
		t.Fatal("expected error on 500")
	}
}
