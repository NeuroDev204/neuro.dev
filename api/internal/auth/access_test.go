package auth

import (
	"context"
	"strings"
	"testing"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/auth/authtest"
)

var now = time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)

const team = "team.cloudflareaccess.com"

func claims(over map[string]any) map[string]any {
	c := map[string]any{"iss": "https://" + team, "aud": []string{"aud-1"}, "email": "me@x.io", "exp": now.Add(time.Hour).Unix()}
	for k, v := range over {
		c[k] = v
	}
	return c
}

func setup(t *testing.T) (*Access, authtest.Key, *authtest.JWKS) {
	key := authtest.NewKey(t, "k1")
	srv := authtest.NewJWKS(t, key)
	a := NewAccess(AccessConfig{TeamDomain: team, AUD: "aud-1", Email: "me@x.io", JWKSURL: srv.URL}, srv.Client())
	return a, key, srv
}

func TestVerify(t *testing.T) {
	a, key, _ := setup(t)
	other := authtest.NewKey(t, "k1") // same kid, different key: signature must fail
	hdr := func() map[string]any { return map[string]any{"alg": "RS256", "typ": "JWT"} }
	cases := []struct {
		name  string
		token string
		ok    bool
	}{
		{"valid", key.Sign(t, hdr(), claims(nil)), true},
		{"aud as string", key.Sign(t, hdr(), claims(map[string]any{"aud": "aud-1"})), true},
		{"aud array containing ours", key.Sign(t, hdr(), claims(map[string]any{"aud": []string{"x", "aud-1"}})), true},
		{"wrong aud", key.Sign(t, hdr(), claims(map[string]any{"aud": []string{"nope"}})), false},
		{"expired", key.Sign(t, hdr(), claims(map[string]any{"exp": now.Add(-time.Second).Unix()})), false},
		{"missing exp", key.Sign(t, hdr(), map[string]any{"iss": "https://" + team, "aud": []string{"aud-1"}, "email": "me@x.io"}), false},
		{"wrong email", key.Sign(t, hdr(), claims(map[string]any{"email": "eve@x.io"})), false},
		{"wrong iss", key.Sign(t, hdr(), claims(map[string]any{"iss": "https://evil.cloudflareaccess.com"})), false},
		{"signed by other key", other.Sign(t, hdr(), claims(nil)), false},
		{"alg none", authtest.Unsigned(t, map[string]any{"alg": "none", "kid": "k1"}, claims(nil)), false},
		{"alg HS256", key.Sign(t, map[string]any{"alg": "HS256"}, claims(nil)), false},
		{"unknown kid", key.Sign(t, map[string]any{"alg": "RS256", "kid": "zzz"}, claims(nil)), false},
		{"malformed", "abc.def", false},
		{"empty", "", false},
	}
	for _, c := range cases {
		email, err := a.Verify(context.Background(), c.token, now)
		if c.ok && (err != nil || email != "me@x.io") {
			t.Errorf("%s: email=%q err=%v", c.name, email, err)
		}
		if !c.ok && err == nil {
			t.Errorf("%s: expected error", c.name)
		}
	}
}

func TestVerifyTamperedPayload(t *testing.T) {
	a, key, _ := setup(t)
	good := key.Sign(t, map[string]any{"alg": "RS256"}, claims(nil))
	evil := key.Sign(t, map[string]any{"alg": "RS256"}, claims(map[string]any{"email": "eve@x.io"}))
	g, e := strings.Split(good, "."), strings.Split(evil, ".")
	forged := g[0] + "." + e[1] + "." + g[2] // evil payload under the good signature
	if _, err := a.Verify(context.Background(), forged, now); err == nil {
		t.Fatal("tampered payload accepted")
	}
}

func TestJWKSCached(t *testing.T) {
	a, key, srv := setup(t)
	tok := key.Sign(t, map[string]any{"alg": "RS256"}, claims(nil))
	for i := 0; i < 3; i++ {
		if _, err := a.Verify(context.Background(), tok, now); err != nil {
			t.Fatal(err)
		}
	}
	if srv.Hits() != 1 {
		t.Fatalf("jwks fetched %d times, want 1", srv.Hits())
	}
}
