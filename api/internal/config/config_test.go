package config

import "testing"

func env(m map[string]string) func(string) string { return func(k string) string { return m[k] } }

func TestLoadDefaults(t *testing.T) {
	c, err := Load(env(map[string]string{"NEURO_API_KEY": "k", "NEURO_HASH_SECRET": "s", "NEURO_AUTH_MODE": "dev"}))
	if err != nil {
		t.Fatal(err)
	}
	if c.Addr != "127.0.0.1:8080" || c.DBPath != "./data/neuro.db" || c.MailMode != "log" || c.AllowedOrigin != "https://neuro.io.vn" {
		t.Fatalf("bad defaults: %+v", c)
	}
}

func TestLoadErrors(t *testing.T) {
	cases := map[string]map[string]string{
		"no api key":     {"NEURO_AUTH_MODE": "dev", "NEURO_HASH_SECRET": "s"},
		"no hash secret": {"NEURO_API_KEY": "k", "NEURO_AUTH_MODE": "dev"},
		"resend no key":  {"NEURO_API_KEY": "k", "NEURO_HASH_SECRET": "s", "NEURO_MAIL_MODE": "resend", "NEURO_AUTH_MODE": "dev"},
		"unknown mail":   {"NEURO_API_KEY": "k", "NEURO_HASH_SECRET": "s", "NEURO_MAIL_MODE": "smtp", "NEURO_AUTH_MODE": "dev"},
	}
	for name, m := range cases {
		if _, err := Load(env(m)); err == nil {
			t.Errorf("%s: expected error", name)
		}
	}
}

func base(extra map[string]string) map[string]string {
	m := map[string]string{"NEURO_API_KEY": "k", "NEURO_HASH_SECRET": "s"}
	for k, v := range extra {
		m[k] = v
	}
	return m
}

func TestLoadAdminDefaults(t *testing.T) {
	c, err := Load(env(base(map[string]string{"NEURO_AUTH_MODE": "dev", "NEURO_ADDR": "127.0.0.1:8080"})))
	if err != nil {
		t.Fatal(err)
	}
	if c.TZ.String() != "Asia/Ho_Chi_Minh" || c.AdminOrigin != "https://admin.neuro.io.vn" || c.UploadDir != "./data/uploads" || c.AuthMode != "dev" {
		t.Fatalf("bad admin defaults: %+v", c)
	}
}

func TestLoadAccessMode(t *testing.T) {
	c, err := Load(env(base(map[string]string{"NEURO_ACCESS_TEAM_DOMAIN": "t.cloudflareaccess.com", "NEURO_ACCESS_AUD": "aud", "NEURO_ADMIN_EMAIL": "me@x.io"})))
	if err != nil || c.AuthMode != "access" {
		t.Fatalf("mode=%q err=%v", c.AuthMode, err)
	}
}

func TestLoadAdminErrors(t *testing.T) {
	cases := map[string]map[string]string{
		"dev on 0.0.0.0":    {"NEURO_AUTH_MODE": "dev", "NEURO_ADDR": "0.0.0.0:8080"},
		"access no team":    {"NEURO_ACCESS_AUD": "a", "NEURO_ADMIN_EMAIL": "e@x.io"},
		"access no aud":     {"NEURO_ACCESS_TEAM_DOMAIN": "t", "NEURO_ADMIN_EMAIL": "e@x.io"},
		"access no email":   {"NEURO_ACCESS_TEAM_DOMAIN": "t", "NEURO_ACCESS_AUD": "a"},
		"unknown auth mode": {"NEURO_AUTH_MODE": "none"},
		"unknown timezone":  {"NEURO_AUTH_MODE": "dev", "NEURO_TZ": "Nowhere/City"},
	}
	for name, m := range cases {
		if _, err := Load(env(base(m))); err == nil {
			t.Errorf("%s: expected error", name)
		}
	}
}
