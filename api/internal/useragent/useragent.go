// Package useragent turns a User-Agent string into the few facts the admin shows:
// device kind, operating system, browser and whether it is a bot.
package useragent

import (
	"regexp"
	"strings"
)

type Info struct {
	Device, OS, Browser string // Device: mobile, tablet, desktop, bot, or "" for an empty UA
	Bot                 bool
}

const (
	maxInput = 512
	maxField = 40
)

var (
	appleOSRe  = regexp.MustCompile(`(?:iPhone OS|CPU OS) (\d+)(?:_(\d+))?`)
	androidRe  = regexp.MustCompile(`Android (\d+(?:\.\d+)?)`)
	botNameRe  = regexp.MustCompile(`(?i)[a-z0-9_.-]*(?:bot|crawler|spider|slurp)`)
	browserRes = []struct {
		re   *regexp.Regexp
		name string
	}{ // order matters: many browsers also claim Chrome or Safari
		{regexp.MustCompile(`Edg(?:A|iOS)?/(\d+)`), "Edge"},
		{regexp.MustCompile(`OPR/(\d+)`), "Opera"},
		{regexp.MustCompile(`SamsungBrowser/(\d+)`), "Samsung Internet"},
		{regexp.MustCompile(`CriOS/(\d+)`), "Chrome"},
		{regexp.MustCompile(`FxiOS/(\d+)`), "Firefox"},
		{regexp.MustCompile(`Firefox/(\d+)`), "Firefox"},
		{regexp.MustCompile(`Chrome/(\d+)`), "Chrome"},
		{regexp.MustCompile(`Version/(\d+)[^ ]* (?:Mobile/[^ ]+ )?Safari/`), "Safari"},
	}
	botMarkers = []struct{ marker, name string }{
		{"bot", ""}, {"crawler", ""}, {"spider", ""}, {"slurp", ""},
		{"curl/", "curl"}, {"wget/", "Wget"}, {"python-requests", "python-requests"},
		{"go-http-client", "Go-http-client"}, {"headlesschrome", "HeadlessChrome"}, {"lighthouse", "Lighthouse"},
	}
)

func Parse(ua string) Info {
	if len(ua) > maxInput {
		ua = ua[:maxInput]
	}
	if strings.TrimSpace(ua) == "" {
		return Info{}
	}
	low := strings.ToLower(ua)
	for _, b := range botMarkers {
		if strings.Contains(low, b.marker) {
			name := b.name
			if name == "" {
				name = botNameRe.FindString(ua)
			}
			if name == "" {
				name = "Bot"
			}
			return Info{Device: "bot", Browser: clip(name), Bot: true}
		}
	}
	return Info{Device: device(ua), OS: clip(osName(ua)), Browser: clip(browser(ua))}
}

func device(ua string) string {
	switch {
	case strings.Contains(ua, "iPad"):
		return "tablet"
	case strings.Contains(ua, "iPhone"), strings.Contains(ua, "iPod"):
		return "mobile"
	case strings.Contains(ua, "Android"):
		if strings.Contains(ua, "Mobile") {
			return "mobile"
		}
		return "tablet"
	case strings.Contains(ua, "Mobile"):
		return "mobile"
	}
	return "desktop"
}

func osName(ua string) string {
	apple := func(name string) string {
		m := appleOSRe.FindStringSubmatch(ua)
		switch {
		case m == nil:
			return name
		case m[2] == "":
			return name + " " + m[1]
		}
		return name + " " + m[1] + "." + m[2]
	}
	switch {
	case strings.Contains(ua, "iPad"):
		return apple("iPadOS")
	case strings.Contains(ua, "iPhone"), strings.Contains(ua, "iPod"):
		return apple("iOS")
	case strings.Contains(ua, "Android"):
		if m := androidRe.FindStringSubmatch(ua); m != nil {
			return "Android " + m[1]
		}
		return "Android"
	case strings.Contains(ua, "Windows"):
		return "Windows" // Windows 10 and 11 send the same "Windows NT 10.0"
	case strings.Contains(ua, "CrOS"):
		return "ChromeOS"
	case strings.Contains(ua, "Macintosh"), strings.Contains(ua, "Mac OS X"):
		return "macOS" // the version in the UA is frozen at 10_15_7
	case strings.Contains(ua, "Linux"), strings.Contains(ua, "X11"):
		return "Linux"
	}
	return ""
}

func browser(ua string) string {
	for _, b := range browserRes {
		if m := b.re.FindStringSubmatch(ua); m != nil {
			return b.name + " " + m[1]
		}
	}
	return ""
}

func clip(s string) string {
	if len(s) <= maxField {
		return s
	}
	return strings.ToValidUTF8(s[:maxField], "")
}
