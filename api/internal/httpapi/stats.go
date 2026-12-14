package httpapi

import (
	"net/http"

	"github.com/NeuroDev204/neuro.dev/api/internal/metrics"
)

// getStats exposes only aggregates, never personal data.
func (d server) getStats(w http.ResponseWriter, r *http.Request) {
	ps, err := d.Store.ListPublished(r.Context(), false)
	if err != nil {
		d.Log.Error("stats projects", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	now := d.Now()
	w.Header().Set("Cache-Control", "public, s-maxage=30")
	writeJSON(w, http.StatusOK, map[string]any{
		"uptimeSeconds": int64(d.Metrics.Uptime(now).Seconds()),
		"rssBytes":      metrics.RSSBytes(),
		"p95Ms":         float64(d.Metrics.P95(now).Microseconds()) / 1000,
		"requests24h":   d.Metrics.Count(now),
		"projects":      len(ps),
	})
}
