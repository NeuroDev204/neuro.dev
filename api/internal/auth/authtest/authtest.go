// Package authtest builds signed Cloudflare-Access-style JWTs and a fake JWKS server for tests.
package authtest

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"math/big"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
)

type Key struct {
	Priv *rsa.PrivateKey
	KID  string
}

func NewKey(t testing.TB, kid string) Key {
	t.Helper()
	k, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	return Key{Priv: k, KID: kid}
}

func b64(b []byte) string { return base64.RawURLEncoding.EncodeToString(b) }

func (k Key) jwk() map[string]string {
	return map[string]string{"kid": k.KID, "kty": "RSA", "alg": "RS256", "use": "sig",
		"n": b64(k.Priv.N.Bytes()), "e": b64(big.NewInt(int64(k.Priv.E)).Bytes())}
}

func enc(t testing.TB, v any) string {
	t.Helper()
	b, err := json.Marshal(v)
	if err != nil {
		t.Fatal(err)
	}
	return b64(b)
}

// Sign always signs with RSA-SHA256 whatever header["alg"] claims, so tests can lie about alg.
func (k Key) Sign(t testing.TB, header, claims map[string]any) string {
	t.Helper()
	if _, ok := header["kid"]; !ok {
		header["kid"] = k.KID
	}
	signing := enc(t, header) + "." + enc(t, claims)
	sum := sha256.Sum256([]byte(signing))
	sig, err := rsa.SignPKCS1v15(rand.Reader, k.Priv, crypto.SHA256, sum[:])
	if err != nil {
		t.Fatal(err)
	}
	return signing + "." + b64(sig)
}

// Unsigned returns a token with an empty signature part.
func Unsigned(t testing.TB, header, claims map[string]any) string {
	return enc(t, header) + "." + enc(t, claims) + "."
}

type JWKS struct {
	*httptest.Server
	hits atomic.Int32
}

func (j *JWKS) Hits() int { return int(j.hits.Load()) }

func NewJWKS(t testing.TB, keys ...Key) *JWKS {
	j := &JWKS{}
	j.Server = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		j.hits.Add(1)
		list := make([]map[string]string, 0, len(keys))
		for _, k := range keys {
			list = append(list, k.jwk())
		}
		json.NewEncoder(w).Encode(map[string]any{"keys": list})
	}))
	t.Cleanup(j.Close)
	return j
}
