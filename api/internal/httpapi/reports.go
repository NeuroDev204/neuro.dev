package httpapi

import (
	"encoding/csv"
	"net/http"
	"strconv"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

var eventTypes = []string{"page_view", "contact_click", "contact_submit", "project_click", "error", "admin_action"}

func validEventType(s string) bool {
	for _, t := range eventTypes {
		if t == s {
			return true
		}
	}
	return false
}

// intParam reads an integer query parameter in [min,max]; ok is false when it is present but invalid.
func intParam(r *http.Request, name string, def, min, max int) (int, bool) {
	raw := r.URL.Query().Get(name)
	if raw == "" {
		return def, true
	}
	n, err := strconv.Atoi(raw)
	if err != nil || n < min || n > max {
		return 0, false
	}
	return n, true
}

func badParam(w http.ResponseWriter) { writeErr(w, http.StatusBadRequest, "invalid_param") }

func (d server) timeseries(w http.ResponseWriter, r *http.Request) {
	typ := r.URL.Query().Get("type")
	if typ == "" {
		typ = "page_view"
	}
	days, ok := intParam(r, "days", 30, 1, 90)
	if !ok || !validEventType(typ) {
		badParam(w)
		return
	}
	out, err := d.Store.DailyCounts(r.Context(), typ, days, d.Now(), d.Cfg.TZ)
	if err != nil {
		d.Log.Error("timeseries", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (d server) topPaths(w http.ResponseWriter, r *http.Request) {
	days, ok1 := intParam(r, "days", 7, 1, 90)
	limit, ok2 := intParam(r, "limit", 5, 1, 200)
	if !ok1 || !ok2 {
		badParam(w)
		return
	}
	out, err := d.Store.TopPaths(r.Context(), d.Now().AddDate(0, 0, -days), limit)
	if err != nil {
		d.Log.Error("top paths", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (d server) listEvents(w http.ResponseWriter, r *http.Request) {
	typ := r.URL.Query().Get("type")
	limit, ok1 := intParam(r, "limit", 50, 1, 200)
	before, ok2 := intParam(r, "before", 0, 0, 1<<31-1)
	if !ok1 || !ok2 || (typ != "" && !validEventType(typ)) {
		badParam(w)
		return
	}
	out, err := d.Store.ListEvents(r.Context(), typ, limit, int64(before))
	if err != nil {
		d.Log.Error("list events", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	writeJSON(w, http.StatusOK, out)
}

type contactJSON struct {
	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Email       string    `json:"email"`
	ProjectType string    `json:"projectType"`
	Budget      string    `json:"budget"`
	Timeline    string    `json:"timeline"`
	Message     string    `json:"message"`
	Source      string    `json:"source"`
	Notified    bool      `json:"notified"`
	CreatedAt   time.Time `json:"createdAt"`
	CustomerID  int64     `json:"customerId"`
	SID         string    `json:"sid"`
}

func toContactJSON(c store.Contact) contactJSON {
	return contactJSON{c.ID, c.Name, c.Email, c.ProjectType, c.Budget, c.Timeline, c.Message, c.Source, c.Notified, c.CreatedAt, c.CustomerID, c.SID}
}

func (d server) listContacts(w http.ResponseWriter, r *http.Request) {
	limit, ok1 := intParam(r, "limit", 50, 1, 200)
	before, ok2 := intParam(r, "before", 0, 0, 1<<31-1)
	if !ok1 || !ok2 {
		badParam(w)
		return
	}
	rows, err := d.Store.ListContacts(r.Context(), limit+1, int64(before))
	if err != nil {
		d.Log.Error("list contacts", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	var next *int64
	if len(rows) > limit {
		rows = rows[:limit]
		id := rows[len(rows)-1].ID
		next = &id
	}
	items := make([]contactJSON, 0, len(rows))
	for _, c := range rows {
		items = append(items, toContactJSON(c))
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "next": next})
}

// csvSafe neutralises spreadsheet formulas: a leading = + - @ (or tab/CR) gets a quote prefix.
func csvSafe(s string) string {
	if s != "" && (s[0] == '=' || s[0] == '+' || s[0] == '-' || s[0] == '@' || s[0] == '\t' || s[0] == '\r') {
		return "'" + s
	}
	return s
}

func (d server) exportContacts(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="contacts.csv"`)
	cw := csv.NewWriter(w)
	cw.Write([]string{"id", "created_at", "name", "email", "project_type", "budget", "timeline", "message", "source", "notified"})
	var before int64
	for {
		rows, err := d.Store.ListContacts(r.Context(), 200, before)
		if err != nil {
			d.Log.Error("export contacts", "err", err)
			break
		}
		for _, c := range rows {
			cw.Write([]string{strconv.FormatInt(c.ID, 10), c.CreatedAt.UTC().Format(time.RFC3339), csvSafe(c.Name), csvSafe(c.Email),
				csvSafe(c.ProjectType), csvSafe(c.Budget), csvSafe(c.Timeline), csvSafe(c.Message), c.Source, strconv.FormatBool(c.Notified)})
		}
		if len(rows) < 200 {
			break
		}
		before = rows[len(rows)-1].ID
	}
	cw.Flush()
}
