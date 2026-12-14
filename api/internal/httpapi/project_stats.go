package httpapi

import "net/http"

func (d server) projectStats(w http.ResponseWriter, r *http.Request) {
	days, ok := intParam(r, "days", 7, 1, 90)
	if !ok {
		badParam(w)
		return
	}
	out, err := d.Store.ProjectStats(r.Context(), days, d.Now(), d.Cfg.TZ)
	if err != nil {
		d.internal(w, "project stats", err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}
