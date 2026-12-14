// Package mail sends notification emails.
package mail

import (
	"context"
	"log/slog"
)

// IdemKey, when set, lets the provider drop a repeat of the same logical email.
type Message struct{ Subject, Text, ReplyTo, IdemKey string }

type Mailer interface {
	Send(ctx context.Context, m Message) error
}

// LogMailer writes the email to the log instead of sending it (local dev).
type LogMailer struct{ Log *slog.Logger }

func (l LogMailer) Send(_ context.Context, m Message) error {
	l.Log.Info("mail (log mode)", "subject", m.Subject, "reply_to", m.ReplyTo, "text", m.Text)
	return nil
}
