package httpapi

import (
	"context"
	"encoding/csv"
	"encoding/json"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func TestReportParamValidation(t *testing.T) {
	h, _ := newTestServer(t)
	cases := []struct {
		path string
		code int
	}{
		{"/admin/v1/timeseries?days=0", 400},
		{"/admin/v1/timeseries?days=91", 400},
		{"/admin/v1/timeseries?days=abc", 400},
		{"/admin/v1/timeseries?type=nope", 400},
		{"/admin/v1/timeseries?type=admin_action&days=7", 200},
		{"/admin/v1/timeseries", 200},
		{"/admin/v1/top-paths?limit=0", 400},
		{"/admin/v1/top-paths?limit=201", 400},
		{"/admin/v1/top-paths?days=7&limit=5", 200},
		{"/admin/v1/events?type=nope", 400},
		{"/admin/v1/events?limit=500", 400},
		{"/admin/v1/events?before=-1", 400},
		{"/admin/v1/contacts?limit=0", 400},
	}
	for _, c := range cases {
		if rr := do(h, "GET", c.path); rr.Code != c.code {
			t.Errorf("%s: status=%d want %d (%s)", c.path, rr.Code, c.code, rr.Body.String())
		}
	}
}

func TestTimeseriesShape(t *testing.T) {
	h, st := newTestServer(t) // Now 2026-12-14 12:00 UTC
	st.InsertEvent(context.Background(), store.Event{Type: "page_view", Path: "/", CreatedAt: time.Date(2026, 12, 14, 3, 0, 0, 0, time.UTC)})
	var out []struct {
		Date  string `json:"date"`
		Count int    `json:"count"`
	}
	rr := do(h, "GET", "/admin/v1/timeseries?days=7")
	if err := json.Unmarshal(rr.Body.Bytes(), &out); err != nil || len(out) != 7 || out[6].Date != "2026-12-14" || out[6].Count != 1 {
		t.Fatalf("out=%+v err=%v body=%s", out, err, rr.Body.String())
	}
}

func TestContactsListPaging(t *testing.T) {
	h, st := newTestServer(t)
	for _, k := range []string{"a", "b", "c"} {
		st.InsertContact(context.Background(), store.Contact{IdempotencyKey: k, Name: "N" + k, Email: k + "@x.io", ProjectType: "Full MVP",
			Budget: "Not specified", Timeline: "Flexible", Message: "m", Source: "direct", CreatedAt: time.Now()})
	}
	var out struct {
		Items []struct {
			ID    int64  `json:"id"`
			Email string `json:"email"`
		} `json:"items"`
		Next *int64 `json:"next"`
	}
	json.Unmarshal(do(h, "GET", "/admin/v1/contacts?limit=2").Body.Bytes(), &out)
	if len(out.Items) != 2 || out.Next == nil || out.Items[0].Email != "c@x.io" {
		t.Fatalf("page1=%+v next=%v", out.Items, out.Next)
	}
	var out2 struct {
		Items []struct {
			ID int64 `json:"id"`
		} `json:"items"`
		Next *int64 `json:"next"`
	}
	json.Unmarshal(do(h, "GET", "/admin/v1/contacts?limit=2&before="+strconv.FormatInt(*out.Next, 10)).Body.Bytes(), &out2)
	if len(out2.Items) != 1 || out2.Next != nil {
		t.Fatalf("page2=%+v next=%v", out2.Items, out2.Next)
	}
}

func TestContactsNeedAdminAuth(t *testing.T) {
	h, key := accessServer(t)
	post(h, "k", good())
	if rr := withJWT(h, "/admin/v1/contacts", ""); rr.Code != 403 {
		t.Fatalf("no jwt: status=%d", rr.Code)
	}
	if rr := withJWT(h, "/admin/v1/contacts/export.csv", ""); rr.Code != 403 {
		t.Fatalf("csv no jwt: status=%d", rr.Code)
	}
	rr := withJWT(h, "/admin/v1/contacts", validToken(t, key))
	if rr.Code != 200 || !strings.Contains(rr.Body.String(), "sy@example.com") {
		t.Fatalf("with jwt: status=%d body=%s", rr.Code, rr.Body.String())
	}
}

func TestContactsCSV(t *testing.T) {
	h, st := newTestServer(t)
	for i, name := range []string{`=HYPERLINK("http://x","y")`, "+1", "-2", "@cmd", "Phạm Văn Sỹ"} {
		st.InsertContact(context.Background(), store.Contact{IdempotencyKey: "k" + string(rune('a'+i)), Name: name, Email: "a@x.io", ProjectType: "Full MVP",
			Budget: "Not specified", Timeline: "Flexible", Message: "hi, there\nline2", Source: "direct", CreatedAt: time.Now()})
	}
	rr := do(h, "GET", "/admin/v1/contacts/export.csv")
	if rr.Code != 200 || rr.Header().Get("Content-Type") != "text/csv; charset=utf-8" || !strings.Contains(rr.Header().Get("Content-Disposition"), "attachment") {
		t.Fatalf("status=%d headers=%v", rr.Code, rr.Header())
	}
	rows, err := csv.NewReader(strings.NewReader(rr.Body.String())).ReadAll()
	if err != nil || len(rows) != 6 || rows[0][0] != "id" {
		t.Fatalf("rows=%d err=%v", len(rows), err)
	}
	names := map[string]bool{}
	for _, r := range rows[1:] {
		names[r[2]] = true
		if r[7] != "hi, there\nline2" {
			t.Errorf("message mangled: %q", r[7])
		}
	}
	for _, want := range []string{"'=HYPERLINK(\"http://x\",\"y\")", "'+1", "'-2", "'@cmd", "Phạm Văn Sỹ"} {
		if !names[want] {
			t.Errorf("missing cell %q in %v", want, names)
		}
	}
}
