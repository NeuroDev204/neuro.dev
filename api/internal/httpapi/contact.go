package httpapi

import (
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	netmail "net/mail"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/NeuroDev204/neuro.dev/api/internal/notify"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

const maxContactBody = 16 * 1024

// mailTimeout stays well under the 4 s Next waits for us (spec §8), so a slow
// mail service never triggers the Next-side fallback email as well.
var mailTimeout = 2 * time.Second

var (
	uuidRe       = regexp.MustCompile(`(?i)^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)
	projectTypes = []string{"AI Feature", "Backend / API", "Full MVP", "Full-time Role", "Collaboration"}
	budgets      = []string{"< $1k", "$1k–3k", "$3k–8k", "$8k+", "Not specified"}
	timelines    = []string{"ASAP", "1–3 months", "Flexible", "Not specified"}
)

type contactReq struct {
	IdempotencyKey string `json:"idempotencyKey"`
	Name           string `json:"name"`
	Email          string `json:"email"`
	ProjectType    string `json:"projectType"`
	Budget         string `json:"budget"`
	Timeline       string `json:"timeline"`
	Message        string `json:"message"`
	SID            string `json:"sid"`
}

// validate returns the first invalid field name, or "".
func (c *contactReq) validate() string {
	c.Name, c.Message = strings.TrimSpace(c.Name), strings.TrimSpace(c.Message)
	switch {
	case !uuidRe.MatchString(c.IdempotencyKey):
		return "idempotencyKey"
	case c.Name == "" || utf8.RuneCountInString(c.Name) > 100:
		return "name"
	case !validEmail(c.Email):
		return "email"
	case !slices.Contains(projectTypes, c.ProjectType):
		return "projectType"
	case !slices.Contains(budgets, c.Budget):
		return "budget"
	case !slices.Contains(timelines, c.Timeline):
		return "timeline"
	case c.Message == "" || utf8.RuneCountInString(c.Message) > 5000:
		return "message"
	case c.SID != "" && !uuidRe.MatchString(c.SID):
		return "sid"
	}
	return ""
}

func validEmail(s string) bool {
	if len(s) > 254 {
		return false
	}
	a, err := netmail.ParseAddress(s)
	return err == nil && a.Address == s
}

func (d server) postContact(w http.ResponseWriter, r *http.Request) {
	if subtle.ConstantTimeCompare([]byte(r.Header.Get("X-Api-Key")), []byte(d.Cfg.APIKey)) != 1 {
		writeErr(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxContactBody))
	if err != nil {
		var tooBig *http.MaxBytesError
		if errors.As(err, &tooBig) {
			writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
			return
		}
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return
	}
	var req contactReq
	if err := json.Unmarshal(raw, &req); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return
	}
	if bad := req.validate(); bad != "" {
		writeErr(w, http.StatusBadRequest, bad)
		return
	}

	// Save first: a mail outage must never lose a message.
	ctx := context.WithoutCancel(r.Context())
	c := store.Contact{IdempotencyKey: req.IdempotencyKey, Name: req.Name, Email: req.Email, ProjectType: req.ProjectType,
		Budget: req.Budget, Timeline: req.Timeline, Message: req.Message, Source: "direct", SID: req.SID, CreatedAt: d.Now()}
	id, created, err := d.Store.InsertContact(ctx, c)
	if err != nil {
		d.Log.Error("insert contact", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	if !created {
		writeJSON(w, http.StatusOK, map[string]any{"id": id, "duplicate": true})
		return
	}
	c.ID = id
	mctx, cancel := context.WithTimeout(ctx, mailTimeout)
	defer cancel()
	if err := notify.Contact(mctx, d.Mailer, c); err != nil {
		d.Log.Warn("contact email failed, will retry", "id", id, "err", err)
	} else if err := d.Store.MarkNotified(ctx, id); err != nil {
		d.Log.Error("mark notified", "id", id, "err", err)
	}
	d.record(ctx, store.Event{Type: "contact_submit", Path: "/v1/contact", CreatedAt: d.Now()})
	if d.Hub != nil {
		d.Hub.Publish("contact", map[string]any{"id": id, "name": c.Name, "projectType": c.ProjectType, "at": d.Now().UTC().Format("2006-01-02T15:04:05Z")})
	}
	writeJSON(w, http.StatusCreated, map[string]any{"id": id})
}
