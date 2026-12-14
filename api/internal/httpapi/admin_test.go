package httpapi

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/auth"
	"github.com/NeuroDev204/neuro.dev/api/internal/auth/authtest"
	"github.com/NeuroDev204/neuro.dev/api/internal/ratelimit"
)

func TestAdminMeDev(t *testing.T) {
	h, _ := newTestServer(t)
	rr := do(h, "GET", "/admin/v1/me")
	if rr.Code != 200 || strings.TrimSpace(rr.Body.String()) != `{"email":"dev@localhost"}` {
		t.Fatalf("status=%d body=%s", rr.Code, rr.Body.String())
	}
}

// accessServer builds a server in access mode whose JWKS comes from a fake Cloudflare.
func accessServer(t *testing.T) (http.Handler, authtest.Key) {
	t.Helper()
	key := authtest.NewKey(t, "k1")
	jwks := authtest.NewJWKS(t, key)
	d, _ := testDeps(t, &fakeMailer{})
	d.Cfg.AuthMode = "access"
	d.Access = auth.NewAccess(auth.AccessConfig{TeamDomain: "team.cloudflareaccess.com", AUD: "aud-1", Email: "me@x.io", JWKSURL: jwks.URL}, jwks.Client())
	return New(d), key
}

func withJWT(h http.Handler, path, token string) *httptest.ResponseRecorder {
	req := httptest.NewRequest("GET", path, nil)
	if token != "" {
		req.Header.Set("Cf-Access-Jwt-Assertion", token)
	}
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

func TestAdminAccessRejects(t *testing.T) {
	h, key := accessServer(t)
	claims := func(over map[string]any) map[string]any {
		// testDeps pins Now() to 2026-12-14 12:00 UTC, so token times must be relative to that.
		fixed := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
		c := map[string]any{"iss": "https://team.cloudflareaccess.com", "aud": []string{"aud-1"}, "email": "me@x.io", "exp": fixed.Add(time.Hour).Unix()}
		for k, v := range over {
			c[k] = v
		}
		return c
	}
	hdr := func() map[string]any { return map[string]any{"alg": "RS256"} }
	bad := map[string]string{
		"no header":  "",
		"junk":       "not.a.jwt",
		"expired":    key.Sign(t, hdr(), claims(map[string]any{"exp": time.Date(2026, 12, 14, 11, 59, 0, 0, time.UTC).Unix()})),
		"wrong aud":  key.Sign(t, hdr(), claims(map[string]any{"aud": []string{"other"}})),
		"wrong mail": key.Sign(t, hdr(), claims(map[string]any{"email": "eve@x.io"})),
		"alg none":   authtest.Unsigned(t, map[string]any{"alg": "none", "kid": "k1"}, claims(nil)),
	}
	for name, tok := range bad {
		rr := withJWT(h, "/admin/v1/me", tok)
		if rr.Code != 403 || strings.TrimSpace(rr.Body.String()) != `{"error":"forbidden"}` {
			t.Errorf("%s: status=%d body=%s", name, rr.Code, rr.Body.String())
		}
	}
	good := withJWT(h, "/admin/v1/me", key.Sign(t, hdr(), claims(nil)))
	if good.Code != 200 || !strings.Contains(good.Body.String(), "me@x.io") {
		t.Fatalf("valid token: status=%d body=%s", good.Code, good.Body.String())
	}
}

func TestAdminCSRF(t *testing.T) {
	d, _ := testDeps(t, &fakeMailer{})
	s := server{Deps: d, limiter: ratelimit.New(60)}
	reached := false
	h := s.requireAdmin(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { reached = true; w.WriteHeader(204) }))
	try := func(method, origin string) int {
		reached = false
		req := httptest.NewRequest(method, "http://localhost/admin/v1/x", nil)
		if origin != "" {
			req.Header.Set("Origin", origin)
		}
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)
		return rr.Code
	}
	for _, o := range []string{"", "https://evil.example", "https://admin.neuro.io.vn.evil.example"} {
		if code := try("POST", o); code != 403 || reached {
			t.Errorf("POST origin=%q: code=%d reached=%v", o, code, reached)
		}
	}
	if code := try("POST", "https://admin.neuro.io.vn"); code != 204 || !reached {
		t.Errorf("good origin: code=%d reached=%v", code, reached)
	}
	if code := try("GET", ""); code != 204 {
		t.Errorf("GET without origin: code=%d", code)
	}
}

// validToken signs a token that passes accessServer's checks at testDeps' pinned time.
func validToken(t *testing.T, key authtest.Key) string {
	t.Helper()
	return key.Sign(t, map[string]any{"alg": "RS256"}, map[string]any{
		"iss": "https://team.cloudflareaccess.com", "aud": []string{"aud-1"}, "email": "me@x.io",
		"exp": time.Date(2026, 12, 14, 13, 0, 0, 0, time.UTC).Unix()})
}

func TestAdminDevModeIsLocalOnly(t *testing.T) {
	h, _ := newTestServer(t)
	get := func(host string, hdr map[string]string) int {
		req := httptest.NewRequest("GET", "/admin/v1/me", nil)
		req.Host = host
		for k, v := range hdr {
			req.Header.Set(k, v)
		}
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, req)
		return rr.Code
	}
	for _, host := range []string{"localhost:8080", "127.0.0.1:8080", "[::1]:8080", "admin.localhost:3001", "localhost"} {
		if code := get(host, nil); code != 200 {
			t.Errorf("host %q: status=%d, want 200", host, code)
		}
	}
	for _, host := range []string{"evil.example", "evil.example:8080", "api.neuro.io.vn", "localhost.evil.example", "127.0.0.1.evil.example"} {
		if code := get(host, nil); code != 403 {
			t.Errorf("host %q: status=%d, want 403 (DNS rebinding / public hostname)", host, code)
		}
	}
	for _, hdr := range []string{"Cf-Connecting-IP", "Cf-Ray", "Cf-Access-Jwt-Assertion"} {
		if code := get("localhost:8080", map[string]string{hdr: "x"}); code != 403 {
			t.Errorf("header %s present: status=%d, want 403 (request came through Cloudflare)", hdr, code)
		}
	}
}
