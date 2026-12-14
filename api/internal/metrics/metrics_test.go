package metrics

import (
	"testing"
	"time"
)

func TestP95(t *testing.T) {
	now := time.Date(2026, 12, 14, 12, 30, 0, 0, time.UTC)
	r := New(now.Add(-48 * time.Hour))
	r.Observe(999*time.Millisecond, now.Add(-25*time.Hour)) // outside the 24h window
	for i := 1; i <= 100; i++ {
		r.Observe(time.Duration(i)*time.Millisecond, now)
	}
	if got := r.P95(now); got != 95*time.Millisecond {
		t.Fatalf("p95=%v want 95ms", got)
	}
	if got := r.Count(now); got != 100 {
		t.Fatalf("count=%d want 100", got)
	}
}

func TestEmptyRecorder(t *testing.T) {
	now := time.Now()
	r := New(now)
	if r.P95(now) != 0 || r.Count(now) != 0 {
		t.Fatal("empty recorder must report zeros")
	}
}

func TestUptime(t *testing.T) {
	start := time.Date(2026, 12, 14, 0, 0, 0, 0, time.UTC)
	r := New(start)
	if got := r.Uptime(start.Add(90 * time.Second)); got != 90*time.Second {
		t.Fatalf("uptime=%v", got)
	}
}

func TestPerSecond(t *testing.T) {
	t0 := time.Date(2026, 12, 14, 12, 0, 10, 0, time.UTC)
	r := New(t0.Add(-time.Hour))
	r.Observe(time.Millisecond, t0.Add(-61*time.Second)) // outside the 60 s window
	for i := 0; i < 3; i++ {
		r.Observe(time.Millisecond, t0)
	}
	r.Observe(time.Millisecond, t0.Add(2*time.Second))
	got := r.PerSecond(t0.Add(2 * time.Second))
	if got[57] != 3 || got[58] != 0 || got[59] != 1 {
		t.Fatalf("tail=%v", got[55:])
	}
	sum := 0
	for _, v := range got {
		sum += v
	}
	if sum != 4 {
		t.Fatalf("sum=%d, want 4 (old request must not count)", sum)
	}
}

func TestSnapshotFields(t *testing.T) {
	now := time.Date(2026, 12, 14, 12, 0, 0, 0, time.UTC)
	r := New(now.Add(-90 * time.Second))
	r.Observe(5*time.Millisecond, now)
	s := r.Snapshot(now)
	if s.UptimeSeconds != 90 || s.Requests24h != 1 || s.P95Ms != 5 || s.Goroutines < 1 || s.RPS[59] != 1 {
		t.Fatalf("snapshot=%+v", s)
	}
}
