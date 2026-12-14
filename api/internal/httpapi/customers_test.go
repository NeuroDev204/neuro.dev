package httpapi

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func seedCustomer(t *testing.T, h http.Handler) {
	t.Helper()
	if rr := post(h, "k", good()); rr.Code != 201 {
		t.Fatalf("seed: %d", rr.Code)
	}
}

func TestCustomersListAndDetail(t *testing.T) {
	h, _ := newTestServer(t)
	seedCustomer(t, h)
	rr := do(h, "GET", "/admin/v1/customers")
	if rr.Code != 200 || !strings.Contains(rr.Body.String(), `"email":"sy@example.com"`) || !strings.Contains(rr.Body.String(), `"status":"new"`) {
		t.Fatalf("list: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/admin/v1/customers?status=lost"); rr.Code != 400 {
		t.Errorf("bad status filter: %d", rr.Code)
	}
	if rr := do(h, "GET", "/admin/v1/customers?status=won"); rr.Code != 200 || strings.Contains(rr.Body.String(), "sy@example.com") {
		t.Errorf("won filter: %d %s", rr.Code, rr.Body.String())
	}
	var det struct {
		Customer map[string]any
		Messages []map[string]any
		Timeline []map[string]any
	}
	rr = do(h, "GET", "/admin/v1/customers/1")
	json.Unmarshal(rr.Body.Bytes(), &det)
	if rr.Code != 200 || det.Customer["email"] != "sy@example.com" || len(det.Messages) != 1 || det.Messages[0]["customerId"] != 1.0 || len(det.Timeline) < 1 {
		t.Fatalf("detail: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/admin/v1/customers/99"); rr.Code != 404 {
		t.Errorf("missing: %d", rr.Code)
	}
	if rr := do(h, "GET", "/admin/v1/contacts"); !strings.Contains(rr.Body.String(), `"customerId":1`) || !strings.Contains(rr.Body.String(), `"sid":""`) {
		t.Errorf("contacts list lacks customerId/sid: %s", rr.Body.String())
	}
}

func TestPatchStatusAddsTimeline(t *testing.T) {
	h, _ := newTestServer(t)
	seedCustomer(t, h)
	rr := adminDo(h, "PATCH", "/admin/v1/customers/1", `{"status":"talking"}`)
	if rr.Code != 200 || !strings.Contains(rr.Body.String(), `"status":"talking"`) {
		t.Fatalf("patch: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/admin/v1/customers/1"); !strings.Contains(rr.Body.String(), `"text":"new → talking"`) {
		t.Fatalf("timeline: %s", rr.Body.String())
	}
}

func TestPatchNotesNoEvent(t *testing.T) {
	h, st := newTestServer(t)
	seedCustomer(t, h)
	if rr := adminDo(h, "PATCH", "/admin/v1/customers/1", `{"notes":"khách ở Đà Nẵng"}`); rr.Code != 200 || !strings.Contains(rr.Body.String(), "Đà Nẵng") {
		t.Fatalf("patch: %d %s", rr.Code, rr.Body.String())
	}
	var n int
	st.DB().QueryRow("SELECT COUNT(*) FROM events WHERE type='admin_action'").Scan(&n)
	if n != 0 {
		t.Fatalf("notes edit wrote %d admin events", n)
	}
}

func TestPatchValidation(t *testing.T) {
	h, _ := newTestServer(t)
	seedCustomer(t, h)
	cases := []struct {
		body string
		code int
		err  string
	}{
		{`{"status":"lost"}`, 400, `"status"`},
		{`{"notes":"` + strings.Repeat("ữ", 5001) + `"}`, 400, `"notes"`},
		{`{"status":"won","extra":1}`, 400, "invalid_json"},
	}
	for _, c := range cases {
		if rr := adminDo(h, "PATCH", "/admin/v1/customers/1", c.body); rr.Code != c.code || !strings.Contains(rr.Body.String(), c.err) {
			t.Errorf("%.40s: %d %s", c.body, rr.Code, rr.Body.String())
		}
	}
	if rr := adminDo(h, "PATCH", "/admin/v1/customers/99", `{"status":"won"}`); rr.Code != 404 {
		t.Errorf("missing: %d", rr.Code)
	}
	if rr := do(h, "PATCH", "/admin/v1/customers/1"); rr.Code != 403 {
		t.Errorf("no Origin: %d", rr.Code)
	}
}
