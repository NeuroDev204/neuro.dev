package useragent

import (
	"strings"
	"testing"
)

func TestParse(t *testing.T) {
	cases := []struct {
		ua   string
		want Info
	}{
		{"Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
			Info{"mobile", "iOS 18.1", "Safari 18", false}},
		{"Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
			Info{"mobile", "iOS 18.1", "Chrome 131", false}},
		{"Mozilla/5.0 (iPad; CPU OS 17_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.7 Mobile/15E148 Safari/604.1",
			Info{"tablet", "iPadOS 17.7", "Safari 17", false}},
		{"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
			Info{"mobile", "Android 10", "Chrome 131", false}},
		{"Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
			Info{"tablet", "Android 14", "Chrome 131", false}},
		{"Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
			Info{"mobile", "Android 14", "Samsung Internet 26", false}},
		{"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
			Info{"desktop", "Windows", "Chrome 131", false}},
		{"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
			Info{"desktop", "Windows", "Edge 131", false}},
		{"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
			Info{"desktop", "macOS", "Safari 18", false}},
		{"Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
			Info{"desktop", "Linux", "Firefox 133", false}},
		{"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0",
			Info{"desktop", "Windows", "Opera 115", false}},
		{"Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
			Info{"bot", "", "Googlebot", true}},
		{"curl/8.5.0", Info{"bot", "", "curl", true}},
		{"", Info{}},
	}
	for _, c := range cases {
		if got := Parse(c.ua); got != c.want {
			t.Errorf("Parse(%.60q)\n got %+v\nwant %+v", c.ua, got, c.want)
		}
	}
}

func TestParseHugeInput(t *testing.T) {
	junk := strings.Repeat("Chrome/9999999999 Android ", 200) // ~5 KB
	got := Parse(junk)
	for _, f := range []string{got.Device, got.OS, got.Browser} {
		if len(f) > 40 {
			t.Fatalf("field too long: %d bytes", len(f))
		}
	}
}
