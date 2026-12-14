package httpapi

import (
	"math"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

// geo comes from Cloudflare's "Add visitor location headers" managed transform. Trusted on the same
// terms as CF-Connecting-IP: the API listens on loopback behind the tunnel.
type geo struct {
	Country, Region, City, TZ string
	Lat, Lon                  *float64
}

var countryRe = regexp.MustCompile(`^[A-Z]{2}$`)

func geoFrom(r *http.Request) geo {
	var g geo
	if c := r.Header.Get("CF-IPCountry"); countryRe.MatchString(c) && c != "XX" && c != "T1" {
		g.Country = c
	}
	g.Region = cleanText(r.Header.Get("cf-region"), 80)
	g.City = cleanText(r.Header.Get("cf-ipcity"), 80)
	g.Lat = coord(r.Header.Get("cf-iplatitude"), 90)
	g.Lon = coord(r.Header.Get("cf-iplongitude"), 180)
	if tz := r.Header.Get("cf-timezone"); tz != "" && len(tz) <= 64 {
		if _, err := time.LoadLocation(tz); err == nil {
			g.TZ = tz
		}
	}
	return g
}

// cleanText returns s trimmed, or "" when it is not clean UTF-8 text of at most max runes.
func cleanText(s string, max int) string {
	if !utf8.ValidString(s) || utf8.RuneCountInString(s) > max {
		return ""
	}
	for _, r := range s {
		if unicode.IsControl(r) {
			return ""
		}
	}
	return strings.TrimSpace(s)
}

func coord(s string, limit float64) *float64 {
	f, err := strconv.ParseFloat(s, 64)
	if err != nil || math.IsNaN(f) || f < -limit || f > limit {
		return nil
	}
	return &f
}
