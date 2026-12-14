package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func projectBody(over map[string]any) string {
	m := map[string]any{
		"slug": "demo", "status": "published", "featured": false, "sortOrder": 3, "windowTitle": "demo.dev",
		"statusLabel": map[string]string{"en": "Live", "vi": "Đang chạy"},
		"title":       map[string]string{"en": "Demo", "vi": "Dự án mẫu"},
		"description": map[string]string{"en": "d", "vi": "m"},
		"role":        map[string]string{"en": "", "vi": ""},
		"badges":      map[string][]string{"en": {"Go"}, "vi": {"Go"}},
		"rows":        []map[string]any{{"label": "/", "badge": map[string]string{"en": "Home", "vi": "Trang chủ"}}},
		"logoUrl":     "/uploads/abc.png", "siteUrl": "https://demo.dev", "sourceUrl": "",
	}
	for k, v := range over {
		m[k] = v
	}
	b, _ := json.Marshal(m)
	return string(b)
}

func adminDo(h http.Handler, method, path, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, "http://localhost"+path, strings.NewReader(body))
	req.Header.Set("Origin", "https://admin.neuro.io.vn")
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

func TestAdminProjectsCRUD(t *testing.T) {
	h, _ := newTestServer(t)
	if rr := adminDo(h, "POST", "/admin/v1/projects", projectBody(nil)); rr.Code != 201 {
		t.Fatalf("create: %d %s", rr.Code, rr.Body.String())
	}
	if rr := adminDo(h, "POST", "/admin/v1/projects", projectBody(nil)); rr.Code != 409 || !strings.Contains(rr.Body.String(), "slug_taken") {
		t.Fatalf("duplicate: %d %s", rr.Code, rr.Body.String())
	}
	upd := projectBody(map[string]any{"description": map[string]string{"en": "changed", "vi": "đã đổi"}})
	if rr := adminDo(h, "PUT", "/admin/v1/projects/demo", upd); rr.Code != 200 {
		t.Fatalf("update: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/v1/projects/demo"); rr.Code != 200 || !strings.Contains(rr.Body.String(), "đã đổi") {
		t.Fatalf("public after update: %d %s", rr.Code, rr.Body.String())
	}
	draft := projectBody(map[string]any{"status": "draft"})
	adminDo(h, "PUT", "/admin/v1/projects/demo", draft)
	if rr := do(h, "GET", "/v1/projects/demo"); rr.Code != 404 {
		t.Fatalf("draft must be hidden publicly, got %d", rr.Code)
	}
	if rr := do(h, "GET", "/admin/v1/projects"); !strings.Contains(rr.Body.String(), `"slug":"demo"`) {
		t.Fatalf("admin list must include drafts: %s", rr.Body.String())
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/projects/demo", ""); rr.Code != 204 {
		t.Fatalf("delete: %d", rr.Code)
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/projects/demo", ""); rr.Code != 404 {
		t.Fatalf("delete twice: %d", rr.Code)
	}
}

func TestAdminProjectValidation(t *testing.T) {
	h, _ := newTestServer(t)
	long := strings.Repeat("é", 121)
	cases := []struct {
		name  string
		over  map[string]any
		field string
	}{
		{"slug with space", map[string]any{"slug": "Bad Slug"}, "slug"},
		{"slug 50 chars", map[string]any{"slug": strings.Repeat("a", 50)}, "slug"},
		{"missing vi title", map[string]any{"title": map[string]string{"en": "x", "vi": ""}}, "title"},
		{"title too long", map[string]any{"title": map[string]string{"en": long, "vi": "x"}}, "title"},
		{"js url", map[string]any{"siteUrl": "javascript:alert(1)"}, "siteUrl"},
		{"http logo", map[string]any{"logoUrl": "http://x.io/a.png"}, "logoUrl"},
		{"seven badges", map[string]any{"badges": map[string][]string{"en": {"1", "2", "3", "4", "5", "6", "7"}, "vi": {}}}, "badges"},
		{"bad status", map[string]any{"status": "archived"}, "status"},
		{"too many rows", map[string]any{"rows": make([]map[string]any, 9)}, "rows"},
	}
	for _, c := range cases {
		rr := adminDo(h, "POST", "/admin/v1/projects", projectBody(c.over))
		if rr.Code != 400 || !strings.Contains(rr.Body.String(), `"`+c.field+`"`) {
			t.Errorf("%s: status=%d body=%s want field %q", c.name, rr.Code, rr.Body.String(), c.field)
		}
	}
	if rr := adminDo(h, "POST", "/admin/v1/projects", "{nope"); rr.Code != 400 || !strings.Contains(rr.Body.String(), "invalid_json") {
		t.Errorf("bad json: %d %s", rr.Code, rr.Body.String())
	}
	if rr := adminDo(h, "POST", "/admin/v1/projects", `{"slug":"x","surprise":1}`); rr.Code != 400 {
		t.Errorf("unknown field must be rejected, got %d", rr.Code)
	}
}

func TestAdminFeaturedLimitIs409(t *testing.T) {
	h, _ := newTestServer(t)
	for _, s := range []string{"a", "b", "c"} {
		if rr := adminDo(h, "POST", "/admin/v1/projects", projectBody(map[string]any{"slug": s, "featured": true})); rr.Code != 201 {
			t.Fatalf("%s: %d %s", s, rr.Code, rr.Body.String())
		}
	}
	rr := adminDo(h, "POST", "/admin/v1/projects", projectBody(map[string]any{"slug": "d", "featured": true}))
	if rr.Code != 409 || !strings.Contains(rr.Body.String(), "featured_limit") {
		t.Fatalf("fifth featured: %d %s", rr.Code, rr.Body.String())
	}
}

func TestAdminProjectWritesRecordedAsAdminAction(t *testing.T) {
	h, st := newTestServer(t)
	adminDo(h, "POST", "/admin/v1/projects", projectBody(nil))
	evs, _ := st.ListEvents(context.Background(), "admin_action", 10, 0)
	if len(evs) != 1 || !strings.Contains(evs[0].Meta, "project.create") || !strings.Contains(evs[0].Meta, "dev@localhost") {
		t.Fatalf("events=%+v", evs)
	}
}

func TestAdminProjectsRequireOrigin(t *testing.T) {
	h, _ := newTestServer(t)
	req := httptest.NewRequest("POST", "http://localhost/admin/v1/projects", strings.NewReader(projectBody(nil)))
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	if rr.Code != 403 {
		t.Fatalf("no origin: %d", rr.Code)
	}
}
