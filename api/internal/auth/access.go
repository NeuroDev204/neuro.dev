// Package auth verifies Cloudflare Access JWTs using only the standard library.
package auth

import (
	"context"
	"crypto"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"time"
)

type AccessConfig struct {
	TeamDomain string // e.g. myteam.cloudflareaccess.com
	AUD        string
	Email      string
	JWKSURL    string // defaults to https://<TeamDomain>/cdn-cgi/access/certs
}

type Access struct {
	cfg    AccessConfig
	client *http.Client

	mu          sync.Mutex
	keys        map[string]*rsa.PublicKey
	fetchedAt   time.Time
	lastAttempt time.Time
}

const (
	jwksTTL        = time.Hour
	jwksRefetchGap = time.Minute
)

func NewAccess(c AccessConfig, client *http.Client) *Access {
	if c.JWKSURL == "" {
		c.JWKSURL = "https://" + c.TeamDomain + "/cdn-cgi/access/certs"
	}
	if client == nil {
		client = &http.Client{Timeout: 10 * time.Second}
	}
	return &Access{cfg: c, client: client}
}

var errInvalid = errors.New("invalid token")

// Verify returns the admin email when token is a valid, unexpired RS256 JWT for our audience and email.
func (a *Access) Verify(ctx context.Context, token string, now time.Time) (string, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return "", errInvalid
	}
	var hdr struct {
		Alg string `json:"alg"`
		Kid string `json:"kid"`
	}
	if err := decodePart(parts[0], &hdr); err != nil || hdr.Alg != "RS256" {
		return "", errInvalid
	}
	key, err := a.key(ctx, hdr.Kid, now)
	if err != nil {
		return "", err
	}
	sig, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil {
		return "", errInvalid
	}
	sum := sha256.Sum256([]byte(parts[0] + "." + parts[1]))
	if err := rsa.VerifyPKCS1v15(key, crypto.SHA256, sum[:], sig); err != nil {
		return "", errInvalid
	}

	var cl struct {
		Iss   string          `json:"iss"`
		Aud   json.RawMessage `json:"aud"`
		Email string          `json:"email"`
		Exp   float64         `json:"exp"`
	}
	if err := decodePart(parts[1], &cl); err != nil {
		return "", errInvalid
	}
	if cl.Exp == 0 || now.Unix() >= int64(cl.Exp) {
		return "", errors.New("token expired")
	}
	if cl.Iss != "https://"+a.cfg.TeamDomain {
		return "", errors.New("wrong issuer")
	}
	if !audMatches(cl.Aud, a.cfg.AUD) {
		return "", errors.New("wrong audience")
	}
	if cl.Email == "" || !strings.EqualFold(cl.Email, a.cfg.Email) {
		return "", errors.New("wrong email")
	}
	return cl.Email, nil
}

func decodePart(s string, v any) error {
	b, err := base64.RawURLEncoding.DecodeString(s)
	if err != nil {
		return err
	}
	return json.Unmarshal(b, v)
}

func audMatches(raw json.RawMessage, want string) bool {
	var one string
	if json.Unmarshal(raw, &one) == nil {
		return one == want
	}
	var many []string
	if json.Unmarshal(raw, &many) == nil {
		for _, s := range many {
			if s == want {
				return true
			}
		}
	}
	return false
}

// key returns the public key for kid, refreshing the JWKS when it is stale
// or the kid is unknown (at most once a minute, so garbage kids cannot hammer Cloudflare).
func (a *Access) key(ctx context.Context, kid string, now time.Time) (*rsa.PublicKey, error) {
	a.mu.Lock()
	defer a.mu.Unlock()
	fresh := a.keys != nil && now.Sub(a.fetchedAt) < jwksTTL
	if fresh {
		if k, ok := a.keys[kid]; ok {
			return k, nil
		}
	}
	if !a.lastAttempt.IsZero() && now.Sub(a.lastAttempt) < jwksRefetchGap && fresh {
		return nil, errors.New("unknown key id")
	}
	a.lastAttempt = now
	keys, err := a.fetch(ctx)
	if err != nil {
		return nil, err
	}
	a.keys, a.fetchedAt = keys, now
	if k, ok := keys[kid]; ok {
		return k, nil
	}
	return nil, errors.New("unknown key id")
}

func (a *Access) fetch(ctx context.Context) (map[string]*rsa.PublicKey, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, a.cfg.JWKSURL, nil)
	if err != nil {
		return nil, err
	}
	resp, err := a.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("jwks: status %d", resp.StatusCode)
	}
	var doc struct {
		Keys []struct {
			Kid string `json:"kid"`
			Kty string `json:"kty"`
			N   string `json:"n"`
			E   string `json:"e"`
		} `json:"keys"`
	}
	if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&doc); err != nil {
		return nil, err
	}
	out := map[string]*rsa.PublicKey{}
	for _, k := range doc.Keys {
		if k.Kty != "RSA" {
			continue
		}
		n, err1 := base64.RawURLEncoding.DecodeString(k.N)
		e, err2 := base64.RawURLEncoding.DecodeString(k.E)
		if err1 != nil || err2 != nil {
			continue
		}
		out[k.Kid] = &rsa.PublicKey{N: new(big.Int).SetBytes(n), E: int(new(big.Int).SetBytes(e).Int64())}
	}
	return out, nil
}
