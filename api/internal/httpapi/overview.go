package httpapi

import (
	"net/http"
	"time"
)

func (d server) overview(w http.ResponseWriter, r *http.Request) {
	ctx, now := r.Context(), d.Now()
	local := now.In(d.Cfg.TZ)
	start := time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, d.Cfg.TZ)
	counts, err := d.Store.CountsSince(ctx, start)
	if err != nil {
		d.internal(w, "overview counts", err)
		return
	}
	yesterday, err := d.Store.CountsBetween(ctx, start.AddDate(0, 0, -1), start)
	if err != nil {
		d.internal(w, "overview yesterday", err)
		return
	}
	week, err := d.Store.CountsSince(ctx, start.AddDate(0, 0, -6))
	if err != nil {
		d.internal(w, "overview 7 days", err)
		return
	}
	sources, err := d.Store.ContactSources(ctx)
	if err != nil {
		d.internal(w, "contact sources", err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"today":          counts,
		"yesterday":      yesterday,
		"last7Days":      week,
		"unsentEmails":   counts.UnsentEmails,
		"contactSources": sources,
		"system":         LiveSnapshot(ctx, d.Deps, now),
	})
}
