package httpapi

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

const (
	maxImportBody  = 1 << 20
	maxImportItems = 500
)

type importItem struct {
	contactReq
	CreatedAt string `json:"createdAt"`
}

// stableKey derives a UUID-shaped idempotency key so re-importing the same file never duplicates rows.
func stableKey(email, message, createdAt string) string {
	sum := sha256.Sum256([]byte(email + "|" + message + "|" + createdAt))
	h := hex.EncodeToString(sum[:16])
	return h[:8] + "-" + h[8:12] + "-" + h[12:16] + "-" + h[16:20] + "-" + h[20:32]
}

type invalidItem struct {
	Index int    `json:"index"`
	Field string `json:"field"`
}

// importContacts loads old messages (Formspree history, fallback emails). They are stored as already
// notified: importing must never email anyone.
func (d server) importContacts(w http.ResponseWriter, r *http.Request) {
	source := r.URL.Query().Get("source")
	if source != "fallback-import" && source != "formspree-import" {
		badParam(w)
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxImportBody))
	if err != nil {
		writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
		return
	}
	var items []importItem
	if err := json.Unmarshal(raw, &items); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return
	}
	if len(items) > maxImportItems {
		writeErr(w, http.StatusBadRequest, "too_many")
		return
	}

	imported, skipped := 0, 0
	invalid := []invalidItem{}
	for i, it := range items {
		created := d.Now()
		if it.CreatedAt != "" {
			t, err := time.Parse(time.RFC3339, it.CreatedAt)
			if err != nil {
				invalid = append(invalid, invalidItem{i, "createdAt"})
				continue
			}
			created = t
		}
		if it.IdempotencyKey == "" {
			it.IdempotencyKey = stableKey(it.Email, it.Message, it.CreatedAt)
		}
		if bad := it.validate(); bad != "" {
			invalid = append(invalid, invalidItem{i, bad})
			continue
		}
		_, isNew, err := d.Store.InsertContact(r.Context(), store.Contact{IdempotencyKey: it.IdempotencyKey, Name: it.Name, Email: it.Email,
			ProjectType: it.ProjectType, Budget: it.Budget, Timeline: it.Timeline, Message: it.Message,
			Source: source, Notified: true, CreatedAt: created})
		if err != nil {
			d.Log.Error("import contact", "err", err)
			writeErr(w, http.StatusInternalServerError, "internal")
			return
		}
		if isNew {
			imported++
		} else {
			skipped++
		}
	}
	meta, _ := json.Marshal(map[string]any{"action": "contacts.import", "source": source, "imported": imported, "by": adminEmail(r)})
	d.record(r.Context(), store.Event{Type: "admin_action", Path: r.URL.Path, Meta: string(meta), CreatedAt: d.Now()})
	writeJSON(w, http.StatusOK, map[string]any{"imported": imported, "skipped": skipped, "invalid": invalid})
}
