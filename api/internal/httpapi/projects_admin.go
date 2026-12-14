package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

var slugRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,48}$`)

func runes(s string) int { return utf8.RuneCountInString(s) }

func validURL(s string) bool {
	if s == "" {
		return true
	}
	u, err := url.Parse(s)
	return err == nil && len(s) <= 300 && (u.Scheme == "http" || u.Scheme == "https") && u.Host != ""
}

func validLogo(s string) bool {
	switch {
	case s == "":
		return true
	case strings.HasPrefix(s, "/uploads/"):
		return len(s) <= 200 && !strings.Contains(s, "..")
	default:
		return strings.HasPrefix(s, "https://") && validURL(s)
	}
}

func tooLong(l store.Localized, max int) bool { return runes(l.EN) > max || runes(l.VI) > max }

func listTooBig(l []string, maxItems, maxLen int) bool {
	if len(l) > maxItems {
		return true
	}
	for _, s := range l {
		if runes(s) > maxLen {
			return true
		}
	}
	return false
}

// validateProject returns the first invalid field name, or "".
func validateProject(p *store.Project) string {
	switch {
	case !slugRe.MatchString(p.Slug):
		return "slug"
	case p.Status != "draft" && p.Status != "published":
		return "status"
	case runes(p.WindowTitle) > 60:
		return "windowTitle"
	case tooLong(p.StatusLabel, 30):
		return "statusLabel"
	case strings.TrimSpace(p.Title.EN) == "" || strings.TrimSpace(p.Title.VI) == "" || tooLong(p.Title, 120):
		return "title"
	case tooLong(p.Description, 600):
		return "description"
	case tooLong(p.Role, 160):
		return "role"
	case listTooBig(p.Badges.EN, 6, 30) || listTooBig(p.Badges.VI, 6, 30):
		return "badges"
	case len(p.Rows) > 8:
		return "rows"
	case !validURL(p.SiteURL):
		return "siteUrl"
	case !validURL(p.SourceURL):
		return "sourceUrl"
	case !validLogo(p.LogoURL):
		return "logoUrl"
	}
	for _, r := range p.Rows {
		if runes(r.Label) > 40 || tooLong(r.Badge, 40) {
			return "rows"
		}
	}
	return ""
}

func (d server) readProject(w http.ResponseWriter, r *http.Request) (store.Project, bool) {
	var p store.Project
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 64*1024))
	if err != nil {
		writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
		return p, false
	}
	dec := json.NewDecoder(strings.NewReader(string(raw)))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&p); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return p, false
	}
	return p, true
}

func (d server) recordAdmin(r *http.Request, action, slug string) {
	meta, _ := json.Marshal(map[string]string{"action": action, "slug": slug, "by": adminEmail(r)})
	d.record(r.Context(), store.Event{Type: "admin_action", Path: r.URL.Path, Meta: string(meta), CreatedAt: d.Now()})
}

func (d server) writeProjectErr(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, store.ErrConflict):
		writeErr(w, http.StatusConflict, "slug_taken")
	case errors.Is(err, store.ErrFeaturedLimit):
		writeErr(w, http.StatusConflict, "featured_limit")
	case errors.Is(err, store.ErrNotFound):
		writeErr(w, http.StatusNotFound, "not_found")
	default:
		d.Log.Error("project write", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
	}
}

func (d server) adminListProjects(w http.ResponseWriter, r *http.Request) {
	ps, err := d.Store.ListAllProjects(r.Context())
	if err != nil {
		d.writeProjectErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, ps)
}

func (d server) adminCreateProject(w http.ResponseWriter, r *http.Request) {
	p, ok := d.readProject(w, r)
	if !ok {
		return
	}
	if bad := validateProject(&p); bad != "" {
		writeErr(w, http.StatusBadRequest, bad)
		return
	}
	if err := d.Store.CreateProject(r.Context(), p, d.Now()); err != nil {
		d.writeProjectErr(w, err)
		return
	}
	d.recordAdmin(r, "project.create", p.Slug)
	writeJSON(w, http.StatusCreated, p)
}

func (d server) adminUpdateProject(w http.ResponseWriter, r *http.Request) {
	p, ok := d.readProject(w, r)
	if !ok {
		return
	}
	slug := r.PathValue("slug")
	if p.Slug != "" && p.Slug != slug {
		writeErr(w, http.StatusBadRequest, "slug")
		return
	}
	p.Slug = slug
	if bad := validateProject(&p); bad != "" {
		writeErr(w, http.StatusBadRequest, bad)
		return
	}
	if err := d.Store.UpdateProject(r.Context(), p, d.Now()); err != nil {
		d.writeProjectErr(w, err)
		return
	}
	d.recordAdmin(r, "project.update", slug)
	writeJSON(w, http.StatusOK, p)
}

func (d server) adminDeleteProject(w http.ResponseWriter, r *http.Request) {
	slug := r.PathValue("slug")
	if err := d.Store.DeleteProject(r.Context(), slug); err != nil {
		d.writeProjectErr(w, err)
		return
	}
	d.recordAdmin(r, "project.delete", slug)
	w.WriteHeader(http.StatusNoContent)
}
