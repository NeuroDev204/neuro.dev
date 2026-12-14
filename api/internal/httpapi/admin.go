package httpapi

import (
	"context"
	"net"
	"net/http"
	"strings"
)

type ctxKey int

const adminEmailKey ctxKey = 1

func adminEmail(r *http.Request) string {
	s, _ := r.Context().Value(adminEmailKey).(string)
	return s
}

// requireAdmin guards /admin/v1/*: identity first (dev stub or Cloudflare Access JWT),
// then CSRF (state-changing requests must come from the admin origin).
func (d server) requireAdmin(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var email string
		if d.Cfg.AuthMode == "dev" {
			// Dev mode is for a developer's own machine. Refuse anything that came through Cloudflare
			// (a leaked dev flag in production) or under a public/attacker hostname (DNS rebinding).
			if viaCloudflare(r) || !localHost(r.Host) {
				writeErr(w, http.StatusForbidden, "forbidden")
				return
			}
			email = "dev@localhost"
		} else {
			if d.Access == nil {
				writeErr(w, http.StatusForbidden, "forbidden")
				return
			}
			var err error
			email, err = d.Access.Verify(r.Context(), r.Header.Get("Cf-Access-Jwt-Assertion"), d.Now())
			if err != nil {
				d.Log.Warn("admin auth rejected", "path", r.URL.Path, "reason", err.Error())
				writeErr(w, http.StatusForbidden, "forbidden")
				return
			}
		}
		switch r.Method {
		case http.MethodGet, http.MethodHead, http.MethodOptions:
		default:
			if r.Header.Get("Origin") != d.Cfg.AdminOrigin {
				writeErr(w, http.StatusForbidden, "bad_origin")
				return
			}
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), adminEmailKey, email)))
	})
}

func viaCloudflare(r *http.Request) bool {
	for _, h := range []string{"Cf-Connecting-Ip", "Cf-Ray", "Cf-Access-Jwt-Assertion"} {
		if r.Header.Get(h) != "" {
			return true
		}
	}
	return false
}

// localHost accepts localhost, loopback IPs and *.localhost, with or without a port.
func localHost(hostport string) bool {
	host := hostport
	if h, _, err := net.SplitHostPort(hostport); err == nil {
		host = h
	}
	host = strings.Trim(host, "[]")
	if host == "localhost" || strings.HasSuffix(host, ".localhost") {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

func (d server) adminMe(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"email": adminEmail(r)})
}
