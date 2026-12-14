package httpapi

import (
	"errors"
	"net/http"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func (d server) listProjects(w http.ResponseWriter, r *http.Request) {
	ps, err := d.Store.ListPublished(r.Context(), r.URL.Query().Get("featured") == "1")
	if err != nil {
		d.Log.Error("list projects", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	w.Header().Set("Cache-Control", "public, s-maxage=60")
	writeJSON(w, http.StatusOK, ps)
}

func (d server) getProject(w http.ResponseWriter, r *http.Request) {
	p, err := d.Store.GetPublished(r.Context(), r.PathValue("slug"))
	if errors.Is(err, store.ErrNotFound) {
		writeErr(w, http.StatusNotFound, "not_found")
		return
	}
	if err != nil {
		d.Log.Error("get project", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	w.Header().Set("Cache-Control", "public, s-maxage=60")
	writeJSON(w, http.StatusOK, p)
}
