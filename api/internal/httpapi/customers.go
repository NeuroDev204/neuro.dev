package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

var customerStatuses = map[string]bool{"new": true, "contacted": true, "talking": true, "won": true, "closed": true}

func customerID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id < 1 {
		writeErr(w, http.StatusNotFound, "not_found")
		return 0, false
	}
	return id, true
}

func (d server) listCustomers(w http.ResponseWriter, r *http.Request) {
	status := r.URL.Query().Get("status")
	if status != "" && !customerStatuses[status] {
		badParam(w)
		return
	}
	items, err := d.Store.ListCustomers(r.Context(), status)
	if err != nil {
		d.internal(w, "list customers", err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items})
}

func (d server) getCustomer(w http.ResponseWriter, r *http.Request) {
	id, ok := customerID(w, r)
	if !ok {
		return
	}
	c, msgs, err := d.Store.GetCustomer(r.Context(), id)
	if errors.Is(err, store.ErrNotFound) {
		writeErr(w, http.StatusNotFound, "not_found")
		return
	}
	if err != nil {
		d.internal(w, "get customer", err)
		return
	}
	tl, err := d.Store.CustomerTimeline(r.Context(), id)
	if err != nil {
		d.internal(w, "customer timeline", err)
		return
	}
	out := make([]contactJSON, 0, len(msgs))
	for _, m := range msgs {
		out = append(out, toContactJSON(m))
	}
	writeJSON(w, http.StatusOK, map[string]any{"customer": c, "messages": out, "timeline": tl})
}

func (d server) patchCustomer(w http.ResponseWriter, r *http.Request) {
	id, ok := customerID(w, r)
	if !ok {
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 16*1024))
	if err != nil {
		writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
		return
	}
	var req struct {
		Status *string `json:"status"`
		Notes  *string `json:"notes"`
	}
	dec := json.NewDecoder(strings.NewReader(string(raw)))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return
	}
	if req.Status != nil && !customerStatuses[*req.Status] {
		writeErr(w, http.StatusBadRequest, "status")
		return
	}
	if req.Notes != nil && (!utf8.ValidString(*req.Notes) || utf8.RuneCountInString(*req.Notes) > 5000) {
		writeErr(w, http.StatusBadRequest, "notes")
		return
	}
	c, old, err := d.Store.UpdateCustomer(r.Context(), id, req.Status, req.Notes, d.Now())
	if errors.Is(err, store.ErrNotFound) {
		writeErr(w, http.StatusNotFound, "not_found")
		return
	}
	if err != nil {
		d.internal(w, "update customer", err)
		return
	}
	if req.Status != nil && *req.Status != old {
		d.adminAction(r, map[string]any{"action": "customer.status", "customer": id, "from": old, "to": *req.Status})
	}
	writeJSON(w, http.StatusOK, c)
}
