package httpapi

import (
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strings"

	"github.com/NeuroDev204/neuro.dev/api/internal/privacy"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
	"github.com/NeuroDev204/neuro.dev/api/internal/useragent"
)

const (
	maxEventBody = 2 * 1024
	maxEventPath = 512
)

// clientIP prefers Cloudflare's header; the tunnel is the only way in, so it cannot be spoofed from outside.
func clientIP(r *http.Request) string {
	if ip := r.Header.Get("CF-Connecting-IP"); ip != "" {
		return ip
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func (d server) cors(w http.ResponseWriter, r *http.Request) {
	w.Header().Add("Vary", "Origin")
	if origin := r.Header.Get("Origin"); origin != "" && origin == d.Cfg.AllowedOrigin {
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
	}
}

func (d server) eventsPreflight(w http.ResponseWriter, r *http.Request) {
	d.cors(w, r)
	w.WriteHeader(http.StatusNoContent)
}

var (
	screenRe = regexp.MustCompile(`^\d{2,5}x\d{2,5}$`)
	langRe   = regexp.MustCompile(`^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$`)
)

const maxUA = 512

// refHost keeps only the referring site's host: paths and queries can carry personal data.
func refHost(raw, ownOrigin string) string {
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Hostname() == "" {
		return ""
	}
	host := strings.ToLower(u.Hostname())
	if own, err := url.Parse(ownOrigin); (err == nil && strings.ToLower(own.Hostname()) == host) || len(host) > 253 {
		return ""
	}
	return host
}

type beaconReq struct {
	Type   string `json:"type"`
	Path   string `json:"path"`
	SID    string `json:"sid"`
	Ref    string `json:"ref"`
	Screen string `json:"screen"`
	Lang   string `json:"lang"`
	Slug   string `json:"slug"`
	Target string `json:"target"`
}

// meta validates the request and returns the event meta JSON, or ok=false.
func (b beaconReq) meta() (string, bool) {
	switch {
	case b.Type != "page_view" && b.Type != "contact_click" && b.Type != "project_click",
		len(b.Path) > maxEventPath, !strings.HasPrefix(b.Path, "/"),
		b.SID != "" && !uuidRe.MatchString(b.SID):
		return "", false
	case b.Type == "project_click":
		if !slugRe.MatchString(b.Slug) || (b.Target != "site" && b.Target != "source") {
			return "", false
		}
		m, _ := json.Marshal(map[string]string{"slug": b.Slug, "target": b.Target})
		return string(m), true
	}
	return "", true
}

func (d server) postEvent(w http.ResponseWriter, r *http.Request) {
	d.cors(w, r)
	ip := clientIP(r)
	if !d.limiter.Allow(ip, d.Now()) {
		writeErr(w, http.StatusTooManyRequests, "rate_limited")
		return
	}
	if blocked, err := d.Store.IsBlocked(r.Context(), ip); err != nil {
		d.Log.Error("blocked ip lookup", "err", err)
	} else if blocked {
		w.WriteHeader(http.StatusNoContent) // look normal to the sender, store and publish nothing
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxEventBody))
	if err != nil {
		writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
		return
	}
	var req beaconReq
	if err := json.Unmarshal(raw, &req); err != nil {
		writeErr(w, http.StatusBadRequest, "invalid_json")
		return
	}
	meta, ok := req.meta()
	if !ok {
		writeErr(w, http.StatusBadRequest, "invalid_event")
		return
	}
	now := d.Now()
	ua := strings.ToValidUTF8(r.UserAgent(), "")
	if len(ua) > maxUA {
		ua = strings.ToValidUTF8(ua[:maxUA], "")
	}
	e := store.Event{Type: req.Type, Path: req.Path, Meta: meta, SID: req.SID, CreatedAt: now,
		VisitorHash: privacy.VisitorHash(d.Cfg.HashSecret, ip, r.UserAgent(), now)}
	if err := d.record(r.Context(), e); err != nil {
		d.Log.Error("insert event", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	if req.SID != "" {
		g, info := geoFrom(r), useragent.Parse(ua)
		h := store.SessionHit{SID: req.SID, At: now, IP: ip, UA: ua, Country: g.Country, Region: g.Region, City: g.City, TZ: g.TZ,
			Lat: g.Lat, Lon: g.Lon, Device: info.Device, OS: info.OS, Browser: info.Browser, Bot: info.Bot,
			Referrer: refHost(req.Ref, d.Cfg.AllowedOrigin), Landing: req.Path, PageView: req.Type == "page_view"}
		if screenRe.MatchString(req.Screen) {
			h.Screen = req.Screen
		}
		if langRe.MatchString(req.Lang) {
			h.Lang = req.Lang
		}
		if err := d.Store.TouchSession(r.Context(), h); err != nil {
			d.Log.Error("touch session", "err", err)
		}
	}
	w.WriteHeader(http.StatusNoContent)
}
