// Package notify turns stored contacts into emails.
package notify

import (
	"context"
	"fmt"

	"github.com/NeuroDev204/neuro.dev/api/internal/mail"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func Contact(ctx context.Context, m mail.Mailer, c store.Contact) error {
	text := fmt.Sprintf("Name: %s\nEmail: %s\nProject type: %s\nBudget: %s\nTimeline: %s\n\n%s\n",
		c.Name, c.Email, c.ProjectType, c.Budget, c.Timeline, c.Message)
	return m.Send(ctx, mail.Message{
		Subject: fmt.Sprintf("[neuro.dev] %s — %s", c.ProjectType, c.Name),
		Text:    text,
		ReplyTo: c.Email,
		IdemKey: fmt.Sprintf("contact-%d", c.ID),
	})
}

// RetryPending emails every contact that is still notified=0 and returns how many went out.
func RetryPending(ctx context.Context, st *store.Store, m mail.Mailer) (int, error) {
	pending, err := st.PendingContacts(ctx, 50)
	if err != nil {
		return 0, err
	}
	sent := 0
	for _, c := range pending {
		if err := Contact(ctx, m, c); err != nil {
			continue
		}
		if err := st.MarkNotified(ctx, c.ID); err != nil {
			return sent, err
		}
		sent++
	}
	return sent, nil
}
