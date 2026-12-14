// Package httpapi wires the public HTTP API.
package httpapi

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/auth"
	"github.com/NeuroDev204/neuro.dev/api/internal/config"
	"github.com/NeuroDev204/neuro.dev/api/internal/mail"
	"github.com/NeuroDev204/neuro.dev/api/internal/metrics"
	"github.com/NeuroDev204/neuro.dev/api/internal/ratelimit"
	"github.com/NeuroDev204/neuro.dev/api/internal/realtime"
	"github.com/NeuroDev204/neuro.dev/api/internal/storage"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

// Deps grows per task: Mailer arrives with contact, Metrics with stats.
type Deps struct {
	Store   *store.Store
	Access  *auth.Access // nil in dev auth mode
	Mailer  mail.Mailer
	Metrics *metrics.Recorder
	Hub     *realtime.Hub
	Storage storage.Storage // nil disables uploads
	Cfg     config.Config
	Log     *slog.Logger
	Now     func() time.Time
}

type server struct {
	Deps
	limiter *ratelimit.Limiter
}

func New(deps Deps) http.Handler {
	d := server{Deps: deps, limiter: ratelimit.New(60)}
	mux := http.NewServeMux()
	admin := func(pattern string, h http.HandlerFunc) { mux.Handle(pattern, d.requireAdmin(h)) }
	admin("GET /admin/v1/me", d.adminMe)
	admin("GET /admin/v1/stream", d.stream)
	admin("GET /admin/v1/overview", d.overview)
	admin("GET /admin/v1/timeseries", d.timeseries)
	admin("GET /admin/v1/top-paths", d.topPaths)
	admin("GET /admin/v1/events", d.listEvents)
	admin("GET /admin/v1/contacts", d.listContacts)
	admin("GET /admin/v1/contacts/export.csv", d.exportContacts)
	admin("POST /admin/v1/contacts/import", d.importContacts)
	admin("POST /admin/v1/uploads", d.upload)
	mux.HandleFunc("GET /uploads/{name}", d.serveUpload)
	admin("GET /admin/v1/sessions", d.listSessions)
	admin("GET /admin/v1/sessions/summary", d.sessionSummary)
	admin("GET /admin/v1/sessions/export.csv", d.exportSessions)
	admin("GET /admin/v1/sessions/{sid}", d.getSession)
	admin("DELETE /admin/v1/sessions/{sid}", d.deleteSession)
	admin("GET /admin/v1/customers", d.listCustomers)
	admin("GET /admin/v1/customers/{id}", d.getCustomer)
	admin("PATCH /admin/v1/customers/{id}", d.patchCustomer)
	admin("GET /admin/v1/blocked-ips", d.listBlocked)
	admin("POST /admin/v1/blocked-ips", d.blockIP)
	admin("DELETE /admin/v1/blocked-ips/{ip}", d.unblockIP)
	admin("GET /admin/v1/projects", d.adminListProjects)
	admin("GET /admin/v1/projects/stats", d.projectStats)
	admin("POST /admin/v1/projects", d.adminCreateProject)
	admin("PUT /admin/v1/projects/{slug}", d.adminUpdateProject)
	admin("DELETE /admin/v1/projects/{slug}", d.adminDeleteProject)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Write([]byte("ok"))
	})
	mux.HandleFunc("GET /v1/projects", d.listProjects)
	mux.HandleFunc("GET /v1/projects/{slug}", d.getProject)
	mux.HandleFunc("POST /v1/contact", d.postContact)
	mux.HandleFunc("GET /v1/stats", d.getStats)
	mux.HandleFunc("POST /v1/events", d.postEvent)
	mux.HandleFunc("OPTIONS /v1/events", d.eventsPreflight)
	return d.wrap(mux)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func writeErr(w http.ResponseWriter, status int, code string) {
	writeJSON(w, status, map[string]string{"error": code})
}
