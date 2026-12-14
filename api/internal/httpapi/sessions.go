package httpapi

import (
	"encoding/csv"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

const exportSessionsMax = 5000

// parseCursor reads "<lastSeen RFC3339>,<sid>" as produced by listSessions.
func parseCursor(raw string) (time.Time, string, bool) {
	if raw == "" {
		return time.Time{}, "", true
	}
	i := strings.LastIndexByte(raw, ',')
	if i < 0 {
		return time.Time{}, "", false
	}
	t, err := time.Parse(time.RFC3339, raw[:i])
	sid := raw[i+1:]
	if err != nil || (sid != "" && !uuidRe.MatchString(sid)) {
		return time.Time{}, "", false
	}
	return t, sid, true
}

func cursorOf(x store.Session) string { return x.LastSeen.UTC().Format(time.RFC3339) + "," + x.SID }

func (d server) internal(w http.ResponseWriter, what string, err error) {
	d.Log.Error(what, "err", err)
	writeErr(w, http.StatusInternalServerError, "internal")
}

func (d server) listSessions(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, ok1 := intParam(r, "limit", 50, 1, 200)
	before, beforeSID, ok2 := parseCursor(q.Get("before"))
	if !ok1 || !ok2 || !store.ValidSessionKind(q.Get("filter")) {
		badParam(w)
		return
	}
	items, err := d.Store.ListSessions(r.Context(), store.SessionFilter{Kind: q.Get("filter"), Before: before, BeforeSID: beforeSID, Limit: limit})
	if err != nil {
		d.internal(w, "list sessions", err)
		return
	}
	next := ""
	if len(items) == limit {
		next = cursorOf(items[len(items)-1])
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "next": next})
}

func (d server) sessionSummary(w http.ResponseWriter, r *http.Request) {
	hours, ok := intParam(r, "hours", 24, 1, 720)
	if !ok {
		badParam(w)
		return
	}
	sum, err := d.Store.SummarizeSessions(r.Context(), d.Now().Add(-time.Duration(hours)*time.Hour))
	if err != nil {
		d.internal(w, "session summary", err)
		return
	}
	writeJSON(w, http.StatusOK, sum)
}

func (d server) getSession(w http.ResponseWriter, r *http.Request) {
	sess, pages, cust, err := d.Store.GetSession(r.Context(), r.PathValue("sid"))
	if errors.Is(err, store.ErrNotFound) {
		writeErr(w, http.StatusNotFound, "not_found")
		return
	}
	if err != nil {
		d.internal(w, "get session", err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"session": sess, "pages": pages, "customerId": cust})
}

func (d server) deleteSession(w http.ResponseWriter, r *http.Request) {
	sid := r.PathValue("sid")
	err := d.Store.DeleteSession(r.Context(), sid)
	if errors.Is(err, store.ErrNotFound) {
		writeErr(w, http.StatusNotFound, "not_found")
		return
	}
	if err != nil {
		d.internal(w, "delete session", err)
		return
	}
	d.adminAction(r, map[string]any{"action": "session.delete"})
	w.WriteHeader(http.StatusNoContent)
}

// adminAction records who did what. It stores the route pattern, never the URL, and callers keep
// IPs and sids out of meta: events outlive the 30-day IP window and are pushed over SSE.
func (d server) adminAction(r *http.Request, meta map[string]any) {
	meta["by"] = adminEmail(r)
	b, _ := json.Marshal(meta)
	d.record(r.Context(), store.Event{Type: "admin_action", Path: r.Pattern, Meta: string(b), CreatedAt: d.Now()})
}

func (d server) exportSessions(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="sessions.csv"`)
	cw := csv.NewWriter(w)
	cw.Write([]string{"lastSeen", "ip", "country", "city", "device", "os", "browser", "referrer", "landing", "pageViews", "durationSeconds"})
	cut := d.Now().AddDate(0, 0, -30)
	f := store.SessionFilter{Kind: "all", Limit: 200}
	written := 0
	for written < exportSessionsMax {
		rows, err := d.Store.ListSessions(r.Context(), f)
		if err != nil {
			d.Log.Error("export sessions", "err", err)
			break
		}
		for _, x := range rows {
			if x.LastSeen.Before(cut) || written >= exportSessionsMax {
				written = exportSessionsMax
				break
			}
			cw.Write([]string{x.LastSeen.UTC().Format(time.RFC3339), csvSafe(x.IP), csvSafe(x.Country), csvSafe(x.City), csvSafe(x.Device),
				csvSafe(x.OS), csvSafe(x.Browser), csvSafe(x.Referrer), csvSafe(x.Landing), strconv.Itoa(x.PageViews), strconv.Itoa(x.DurationSeconds)})
			written++
		}
		if len(rows) < f.Limit {
			break
		}
		f.Before, f.BeforeSID = rows[len(rows)-1].LastSeen, rows[len(rows)-1].SID
	}
	cw.Flush()
}

func (d server) listBlocked(w http.ResponseWriter, r *http.Request) {
	list, err := d.Store.ListBlocked(r.Context())
	if err != nil {
		d.internal(w, "list blocked", err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": list})
}

func (d server) blockIP(w http.ResponseWriter, r *http.Request) {
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1024))
	if err != nil {
		writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
		return
	}
	var req struct {
		IP string `json:"ip"`
	}
	if err := json.Unmarshal(raw, &req); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return
	}
	ip := net.ParseIP(strings.TrimSpace(req.IP))
	if ip == nil {
		writeErr(w, http.StatusBadRequest, "ip")
		return
	}
	if err := d.Store.BlockIP(r.Context(), ip.String(), adminEmail(r), d.Now()); err != nil {
		d.internal(w, "block ip", err)
		return
	}
	d.adminAction(r, map[string]any{"action": "ip.block"})
	writeJSON(w, http.StatusCreated, map[string]string{"ip": ip.String()})
}

func (d server) unblockIP(w http.ResponseWriter, r *http.Request) {
	ip := r.PathValue("ip")
	err := d.Store.UnblockIP(r.Context(), ip)
	if errors.Is(err, store.ErrNotFound) {
		writeErr(w, http.StatusNotFound, "not_found")
		return
	}
	if err != nil {
		d.internal(w, "unblock ip", err)
		return
	}
	d.adminAction(r, map[string]any{"action": "ip.unblock"})
	w.WriteHeader(http.StatusNoContent)
}
