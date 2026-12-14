// Package config loads runtime settings from environment variables.
package config

import (
	"errors"
	"fmt"
	"net"
	"time"
	_ "time/tzdata" // so NEURO_TZ works on hosts without a zoneinfo database
)

type Config struct {
	Addr, DBPath, APIKey, HashSecret      string
	MailMode, ResendKey, MailFrom, MailTo string
	AllowedOrigin                         string

	AuthMode                                string // "access" or "dev"
	AccessTeamDomain, AccessAUD, AdminEmail string
	AdminOrigin, UploadDir                  string
	TZ                                      *time.Location
}

func Load(getenv func(string) string) (Config, error) {
	def := func(k, d string) string {
		if v := getenv(k); v != "" {
			return v
		}
		return d
	}
	c := Config{
		Addr:             def("NEURO_ADDR", "127.0.0.1:8080"),
		DBPath:           def("NEURO_DB_PATH", "./data/neuro.db"),
		APIKey:           getenv("NEURO_API_KEY"),
		HashSecret:       getenv("NEURO_HASH_SECRET"),
		MailMode:         def("NEURO_MAIL_MODE", "log"),
		ResendKey:        getenv("NEURO_RESEND_KEY"),
		MailFrom:         getenv("NEURO_MAIL_FROM"),
		MailTo:           getenv("NEURO_MAIL_TO"),
		AllowedOrigin:    def("NEURO_ALLOWED_ORIGIN", "https://neuro.io.vn"),
		AuthMode:         def("NEURO_AUTH_MODE", "access"),
		AccessTeamDomain: getenv("NEURO_ACCESS_TEAM_DOMAIN"),
		AccessAUD:        getenv("NEURO_ACCESS_AUD"),
		AdminEmail:       getenv("NEURO_ADMIN_EMAIL"),
		AdminOrigin:      def("NEURO_ADMIN_ORIGIN", "https://admin.neuro.io.vn"),
		UploadDir:        def("NEURO_UPLOAD_DIR", "./data/uploads"),
	}
	if c.APIKey == "" {
		return c, errors.New("NEURO_API_KEY is required")
	}
	if c.HashSecret == "" {
		return c, errors.New("NEURO_HASH_SECRET is required")
	}
	switch c.MailMode {
	case "log":
	case "resend":
		if c.ResendKey == "" || c.MailFrom == "" || c.MailTo == "" {
			return c, errors.New("NEURO_MAIL_MODE=resend requires NEURO_RESEND_KEY, NEURO_MAIL_FROM, NEURO_MAIL_TO")
		}
	default:
		return c, fmt.Errorf("NEURO_MAIL_MODE must be log or resend, got %q", c.MailMode)
	}

	switch c.AuthMode {
	case "dev":
		if !loopback(c.Addr) {
			return c, fmt.Errorf("NEURO_AUTH_MODE=dev only allowed on a loopback NEURO_ADDR, got %q", c.Addr)
		}
	case "access":
		if c.AccessTeamDomain == "" || c.AccessAUD == "" || c.AdminEmail == "" {
			return c, errors.New("NEURO_AUTH_MODE=access requires NEURO_ACCESS_TEAM_DOMAIN, NEURO_ACCESS_AUD, NEURO_ADMIN_EMAIL")
		}
	default:
		return c, fmt.Errorf("NEURO_AUTH_MODE must be access or dev, got %q", c.AuthMode)
	}

	loc, err := time.LoadLocation(def("NEURO_TZ", "Asia/Ho_Chi_Minh"))
	if err != nil {
		return c, fmt.Errorf("NEURO_TZ: %w", err)
	}
	c.TZ = loc
	return c, nil
}

func loopback(addr string) bool {
	host, _, err := net.SplitHostPort(addr)
	if err != nil {
		return false
	}
	if host == "localhost" {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}
