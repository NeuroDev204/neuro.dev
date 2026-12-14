package httpapi

import (
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"

	"github.com/NeuroDev204/neuro.dev/api/internal/storage"
)

var pngHeader = []byte("\x89PNG\r\n\x1a\n")

func png(extra int) []byte {
	return append(append([]byte{}, pngHeader...), bytes.Repeat([]byte{0}, extra)...)
}

func uploadServer(t *testing.T) http.Handler {
	t.Helper()
	d, _ := testDeps(t, &fakeMailer{})
	st, err := storage.NewLocal(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	d.Storage = st
	return New(d)
}

func upload(h http.Handler, field, filename string, data []byte) *httptest.ResponseRecorder {
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	if field != "" {
		fw, _ := mw.CreateFormFile(field, filename)
		fw.Write(data)
	}
	mw.Close()
	req := httptest.NewRequest("POST", "http://localhost/admin/v1/uploads", &buf)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	req.Header.Set("Origin", "https://admin.neuro.io.vn")
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

func TestUploadPNGAndServe(t *testing.T) {
	h := uploadServer(t)
	rr := upload(h, "file", "logo.png", png(100))
	var out struct {
		URL string `json:"url"`
	}
	json.Unmarshal(rr.Body.Bytes(), &out)
	if rr.Code != 201 || !regexp.MustCompile(`^/uploads/[0-9a-f]{16}\.png$`).MatchString(out.URL) {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
	got := do(h, "GET", out.URL)
	if got.Code != 200 || got.Header().Get("X-Content-Type-Options") != "nosniff" || got.Header().Get("Content-Type") != "image/png" ||
		!strings.Contains(got.Header().Get("Cache-Control"), "immutable") || !bytes.Equal(got.Body.Bytes(), png(100)) {
		t.Fatalf("served: status=%d headers=%v", got.Code, got.Header())
	}
	again := upload(h, "file", "other-name.png", png(100))
	var out2 struct {
		URL string `json:"url"`
	}
	json.Unmarshal(again.Body.Bytes(), &out2)
	if out2.URL != out.URL {
		t.Fatalf("same content must give same url: %q vs %q", out.URL, out2.URL)
	}
}

func TestUploadRejects(t *testing.T) {
	h := uploadServer(t)
	cases := []struct {
		name  string
		field string
		file  string
		data  []byte
		code  int
		err   string
	}{
		{"too large", "file", "a.png", png(513 * 1024), 413, "too_large"},
		{"text named png", "file", "a.png", []byte("just some text, not an image"), 415, "unsupported_type"},
		{"exe", "file", "a.exe", []byte("MZ\x90\x00"), 415, "unsupported_type"},
		{"no file field", "", "", nil, 400, "missing_file"},
		{"wrong field name", "upload", "a.png", png(10), 400, "missing_file"},
	}
	for _, c := range cases {
		rr := upload(h, c.field, c.file, c.data)
		if rr.Code != c.code || !strings.Contains(rr.Body.String(), c.err) {
			t.Errorf("%s: status=%d body=%s", c.name, rr.Code, rr.Body.String())
		}
	}
}

func TestUploadSVG(t *testing.T) {
	h := uploadServer(t)
	clean := []byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>`)
	rr := upload(h, "file", "logo.svg", clean)
	var out struct {
		URL string `json:"url"`
	}
	json.Unmarshal(rr.Body.Bytes(), &out)
	if rr.Code != 201 || !strings.HasSuffix(out.URL, ".svg") {
		t.Fatalf("clean svg: %d %s", rr.Code, rr.Body.String())
	}
	got := do(h, "GET", out.URL)
	if got.Header().Get("Content-Type") != "image/svg+xml" || !strings.Contains(got.Header().Get("Content-Security-Policy"), "default-src 'none'") {
		t.Fatalf("svg headers=%v", got.Header())
	}
	evil := map[string]string{
		"script":         `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>`,
		"SCRIPT upper":   `<svg xmlns="http://www.w3.org/2000/svg"><SCRIPT>alert(1)</SCRIPT></svg>`,
		"onload":         `<svg xmlns="http://www.w3.org/2000/svg" onload="x()"></svg>`,
		"onclick spaced": `<svg xmlns="http://www.w3.org/2000/svg"><rect onClick = "x()"/></svg>`,
		"javascript:":    `<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><rect/></a></svg>`,
		"foreignObject":  `<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div/></foreignObject></svg>`,
		"entity":         `<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x "y">]><svg xmlns="http://www.w3.org/2000/svg"/>`,
	}
	for name, body := range evil {
		rr := upload(h, "file", "e.svg", []byte(body))
		if rr.Code != 400 || !strings.Contains(rr.Body.String(), "unsafe_svg") {
			t.Errorf("%s: status=%d body=%s", name, rr.Code, rr.Body.String())
		}
	}
}

func TestUploadRequiresOrigin(t *testing.T) {
	h := uploadServer(t)
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	fw, _ := mw.CreateFormFile("file", "a.png")
	fw.Write(png(10))
	mw.Close()
	req := httptest.NewRequest("POST", "http://localhost/admin/v1/uploads", &buf)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	if rr.Code != 403 {
		t.Fatalf("status=%d", rr.Code)
	}
}

func TestServeUploadTraversal(t *testing.T) {
	h := uploadServer(t)
	for _, p := range []string{"/uploads/..%2Fgo.mod", "/uploads/%2e%2e/go.mod"} {
		// ServeMux may redirect a cleaned path; either way nothing may be served from it.
		if rr := do(h, "GET", p); rr.Code == 200 || rr.Body.Len() > 0 && strings.Contains(rr.Body.String(), "module github.com") {
			t.Errorf("%s: status=%d, must not be served", p, rr.Code)
		}
	}
	for _, p := range []string{"/uploads/nope.png", "/uploads/A.png", "/uploads/x"} {
		if rr := do(h, "GET", p); rr.Code != 404 {
			t.Errorf("%s: status=%d, want 404", p, rr.Code)
		}
	}
}
