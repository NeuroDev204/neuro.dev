package httpapi

import (
	"encoding/json"
	"strings"
	"testing"
)

func importRow(email, msg string) map[string]any {
	return map[string]any{"name": "Khách " + email, "email": email, "projectType": "Full MVP", "budget": "Not specified",
		"timeline": "Flexible", "message": msg, "createdAt": "2026-12-01T10:00:00Z"}
}

func jsonOf(v any) string { b, _ := json.Marshal(v); return string(b) }

func TestImportIdempotentAndSource(t *testing.T) {
	h, _ := newTestServer(t)
	body := jsonOf([]any{importRow("a@x.io", "one"), importRow("b@x.io", "two")})
	var res struct{ Imported, Skipped int }
	rr := adminDo(h, "POST", "/admin/v1/contacts/import?source=formspree-import", body)
	json.Unmarshal(rr.Body.Bytes(), &res)
	if rr.Code != 200 || res.Imported != 2 || res.Skipped != 0 {
		t.Fatalf("first: %d %s", rr.Code, rr.Body.String())
	}
	rr = adminDo(h, "POST", "/admin/v1/contacts/import?source=formspree-import", body)
	json.Unmarshal(rr.Body.Bytes(), &res)
	if res.Imported != 0 || res.Skipped != 2 {
		t.Fatalf("second: %s", rr.Body.String())
	}
	list := do(h, "GET", "/admin/v1/contacts")
	if strings.Count(list.Body.String(), `"source":"formspree-import"`) != 2 || !strings.Contains(list.Body.String(), `"notified":true`) {
		t.Fatalf("list=%s", list.Body.String())
	}
}

func TestImportReportsInvalid(t *testing.T) {
	h, _ := newTestServer(t)
	bad := importRow("not-an-email", "x")
	body := jsonOf([]any{importRow("ok@x.io", "fine"), bad})
	rr := adminDo(h, "POST", "/admin/v1/contacts/import?source=fallback-import", body)
	var res struct {
		Imported int
		Invalid  []struct {
			Index int
			Field string
		}
	}
	json.Unmarshal(rr.Body.Bytes(), &res)
	if rr.Code != 200 || res.Imported != 1 || len(res.Invalid) != 1 || res.Invalid[0].Index != 1 || res.Invalid[0].Field != "email" {
		t.Fatalf("%d %s", rr.Code, rr.Body.String())
	}
}

func TestImportLimits(t *testing.T) {
	h, _ := newTestServer(t)
	many := make([]any, 501)
	for i := range many {
		many[i] = importRow("a@x.io", "m")
	}
	if rr := adminDo(h, "POST", "/admin/v1/contacts/import?source=fallback-import", jsonOf(many)); rr.Code != 400 || !strings.Contains(rr.Body.String(), "too_many") {
		t.Errorf("501 items: %d %s", rr.Code, rr.Body.String())
	}
	for _, src := range []string{"", "?source=other", "?source=direct"} {
		if rr := adminDo(h, "POST", "/admin/v1/contacts/import"+src, "[]"); rr.Code != 400 {
			t.Errorf("source %q: %d", src, rr.Code)
		}
	}
	if rr := adminDo(h, "POST", "/admin/v1/contacts/import?source=fallback-import", "{nope"); rr.Code != 400 || !strings.Contains(rr.Body.String(), "invalid_json") {
		t.Errorf("bad json: %d %s", rr.Code, rr.Body.String())
	}
	bad := importRow("a@x.io", "m")
	bad["createdAt"] = "yesterday"
	rr := adminDo(h, "POST", "/admin/v1/contacts/import?source=fallback-import", jsonOf([]any{bad}))
	if rr.Code != 200 || !strings.Contains(rr.Body.String(), `"createdAt"`) {
		t.Errorf("bad createdAt must be reported as invalid: %d %s", rr.Code, rr.Body.String())
	}
}

func TestImportDoesNotEmail(t *testing.T) {
	m := &fakeMailer{}
	h, _, _ := newServer(t, m)
	adminDo(h, "POST", "/admin/v1/contacts/import?source=fallback-import", jsonOf([]any{importRow("a@x.io", "m")}))
	if len(m.sent) != 0 {
		t.Fatalf("import sent %d emails", len(m.sent))
	}
}
