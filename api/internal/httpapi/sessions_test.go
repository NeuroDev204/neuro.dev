package httpapi

import (
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestSessionsAPI(t *testing.T) {
	h, _ := newTestServer(t)
	sid := sidN(1)
	beacon(h, "203.0.113.9", iphoneUA, hcmHeaders, `{"type":"page_view","path":"/","sid":"`+sid+`"}`)
	beacon(h, "203.0.113.9", iphoneUA, hcmHeaders, `{"type":"page_view","path":"/projects","sid":"`+sid+`"}`)

	var list struct {
		Items []map[string]any
		Next  string
	}
	rr := do(h, "GET", "/admin/v1/sessions")
	json.Unmarshal(rr.Body.Bytes(), &list)
	if rr.Code != 200 || len(list.Items) != 1 || list.Items[0]["city"] != "Hồ Chí Minh" || list.Items[0]["ip"] != "203.0.113.9" || list.Items[0]["pageViews"] != 2.0 {
		t.Fatalf("list: %d %s", rr.Code, rr.Body.String())
	}
	for _, q := range []string{"?filter=nope", "?limit=0", "?limit=201", "?before=yesterday"} {
		if rr := do(h, "GET", "/admin/v1/sessions"+q); rr.Code != 400 {
			t.Errorf("%s: status=%d", q, rr.Code)
		}
	}
	rr = do(h, "GET", "/admin/v1/sessions/"+sid)
	var det struct {
		Session    map[string]any
		Pages      []map[string]any
		CustomerID *int64 `json:"customerId"`
	}
	json.Unmarshal(rr.Body.Bytes(), &det)
	if rr.Code != 200 || det.Session["sid"] != sid || len(det.Pages) != 2 || det.Pages[1]["path"] != "/projects" || det.CustomerID != nil {
		t.Fatalf("detail: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/admin/v1/sessions/"+sidN(99)); rr.Code != 404 {
		t.Errorf("missing: %d", rr.Code)
	}
	if rr := do(h, "GET", "/admin/v1/sessions/summary?hours=24"); rr.Code != 200 || !strings.Contains(rr.Body.String(), `"humans":1`) {
		t.Errorf("summary: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/admin/v1/sessions/summary?hours=0"); rr.Code != 400 {
		t.Errorf("summary hours=0: %d", rr.Code)
	}
	if rr := do(h, "DELETE", "/admin/v1/sessions/"+sid); rr.Code != 403 {
		t.Errorf("delete without Origin: %d", rr.Code)
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/sessions/"+sid, ""); rr.Code != 204 {
		t.Fatalf("delete: %d %s", rr.Code, rr.Body.String())
	}
	if rr := do(h, "GET", "/admin/v1/sessions/"+sid); rr.Code != 404 {
		t.Errorf("after delete: %d", rr.Code)
	}
}

func TestSessionsPagingCursor(t *testing.T) {
	h, _ := newTestServer(t)
	for i := 0; i < 3; i++ {
		beacon(h, "203.0.113.9", iphoneUA, nil, `{"type":"page_view","path":"/","sid":"`+sidN(10+i)+`"}`) // same second
	}
	seen := map[string]bool{}
	path := "/admin/v1/sessions?limit=2"
	for i := 0; i < 3; i++ {
		var page struct {
			Items []map[string]any
			Next  string
		}
		json.Unmarshal(do(h, "GET", path).Body.Bytes(), &page)
		for _, it := range page.Items {
			seen[it["sid"].(string)] = true
		}
		if page.Next == "" {
			break
		}
		path = "/admin/v1/sessions?limit=2&before=" + page.Next
	}
	if len(seen) != 3 {
		t.Fatalf("saw %d of 3", len(seen))
	}
}

func TestSessionsCSVFormulaSafe(t *testing.T) {
	h, _ := newTestServer(t)
	beacon(h, "203.0.113.9", iphoneUA, map[string]string{"cf-ipcity": "=cmd|' /C calc'!A0"}, `{"type":"page_view","path":"/","sid":"`+sidN(1)+`"}`)
	rr := do(h, "GET", "/admin/v1/sessions/export.csv")
	if rr.Code != 200 || !strings.Contains(rr.Header().Get("Content-Type"), "text/csv") || !strings.Contains(rr.Body.String(), "'=cmd") ||
		!strings.HasPrefix(rr.Body.String(), "lastSeen,ip,country,city,device,os,browser,referrer,landing,pageViews,durationSeconds") {
		t.Fatalf("%d %s", rr.Code, rr.Body.String())
	}
}

func TestBlockedIPsAPI(t *testing.T) {
	h, st := newTestServer(t)
	if rr := adminDo(h, "POST", "/admin/v1/blocked-ips", `{"ip":"not-an-ip"}`); rr.Code != 400 || !strings.Contains(rr.Body.String(), `"ip"`) {
		t.Errorf("bad ip: %d %s", rr.Code, rr.Body.String())
	}
	req := httptest.NewRequest("POST", "http://localhost/admin/v1/blocked-ips", strings.NewReader(`{"ip":"203.0.113.66"}`))
	nr := httptest.NewRecorder()
	h.ServeHTTP(nr, req)
	if nr.Code != 403 {
		t.Errorf("no Origin: %d", nr.Code)
	}
	if rr := adminDo(h, "POST", "/admin/v1/blocked-ips", `{"ip":"203.0.113.66"}`); rr.Code != 201 {
		t.Fatalf("block: %d %s", rr.Code, rr.Body.String())
	}
	beacon(h, "203.0.113.66", iphoneUA, nil, `{"type":"page_view","path":"/"}`)
	count := func() int {
		var n int
		st.DB().QueryRow("SELECT COUNT(*) FROM events WHERE type='page_view'").Scan(&n)
		return n
	}
	if count() != 0 {
		t.Fatal("blocked beacon stored")
	}
	if rr := do(h, "GET", "/admin/v1/blocked-ips"); !strings.Contains(rr.Body.String(), "203.0.113.66") {
		t.Fatalf("list: %s", rr.Body.String())
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/blocked-ips/203.0.113.66", ""); rr.Code != 204 {
		t.Fatalf("unblock: %d", rr.Code)
	}
	beacon(h, "203.0.113.66", iphoneUA, nil, `{"type":"page_view","path":"/"}`)
	if count() != 1 {
		t.Fatal("unblocked beacon not stored")
	}
	if rr := adminDo(h, "DELETE", "/admin/v1/blocked-ips/203.0.113.66", ""); rr.Code != 404 {
		t.Errorf("second unblock: %d", rr.Code)
	}
}
