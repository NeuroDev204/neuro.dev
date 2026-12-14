package metrics

import (
	"testing"
	"time"
)

func TestParseStatTicks(t *testing.T) {
	// comm contains a space and a ')' to prove parsing starts after the LAST ')'
	line := "123 (my proc) name) S 1 2 3 4 5 6 7 8 9 10 250 150 0 0 20 0 1 0 100 1000 100"
	ticks, ok := ParseStatTicks(line)
	if !ok || ticks != 400 {
		t.Fatalf("ticks=%d ok=%v, want 400 true", ticks, ok)
	}
	if _, ok := ParseStatTicks("1 (x) S 1 2"); ok {
		t.Fatal("short line must not parse")
	}
	if _, ok := ParseStatTicks("garbage"); ok {
		t.Fatal("garbage must not parse")
	}
}

func TestCPUPercentFromTicks(t *testing.T) {
	t0 := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	// 100 ticks/s (USER_HZ): 50 ticks in 2 s is 25% of one core.
	if got := cpuPercent(1000, 1050, t0, t0.Add(2*time.Second)); got != 25 {
		t.Fatalf("cpu=%v, want 25", got)
	}
	if got := cpuPercent(1000, 1000, t0, t0); got != 0 {
		t.Fatalf("zero interval must give 0, got %v", got)
	}
}
