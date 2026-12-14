package ratelimit

import (
	"testing"
	"time"
)

func TestLimiter(t *testing.T) {
	l := New(60)
	now := time.Date(2026, 12, 14, 12, 0, 5, 0, time.UTC)
	for i := 0; i < 60; i++ {
		if !l.Allow("ip", now) {
			t.Fatalf("request %d rejected", i+1)
		}
	}
	if l.Allow("ip", now) {
		t.Fatal("61st request must be rejected")
	}
	if !l.Allow("other", now) {
		t.Fatal("other key must be independent")
	}
	if !l.Allow("ip", now.Add(60*time.Second)) {
		t.Fatal("next minute must be allowed again")
	}
}
