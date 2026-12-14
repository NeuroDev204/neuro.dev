package mail

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

type ResendMailer struct {
	APIKey, From, To, BaseURL string
	Client                    *http.Client
}

func (r ResendMailer) Send(ctx context.Context, m Message) error {
	base := r.BaseURL
	if base == "" {
		base = "https://api.resend.com"
	}
	client := r.Client
	if client == nil {
		client = &http.Client{Timeout: 10 * time.Second}
	}
	payload := map[string]any{"from": r.From, "to": []string{r.To}, "subject": m.Subject, "text": m.Text}
	if m.ReplyTo != "" {
		payload["reply_to"] = m.ReplyTo
	}
	b, _ := json.Marshal(payload)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/emails", bytes.NewReader(b))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+r.APIKey)
	req.Header.Set("Content-Type", "application/json")
	if m.IdemKey != "" {
		req.Header.Set("Idempotency-Key", m.IdemKey)
	}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		body, _ := io.ReadAll(io.LimitReader(resp.Body, 512))
		return fmt.Errorf("resend: status %d: %s", resp.StatusCode, body)
	}
	return nil
}
