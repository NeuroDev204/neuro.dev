// Package metrics keeps a rolling 24-hour view of request latency.
package metrics

import (
	"os"
	"runtime"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	hours      = 24
	maxSamples = 2048
)

type bucket struct {
	hour    int64
	count   int
	samples []time.Duration
}

type second struct {
	sec   int64
	count int
}

type Recorder struct {
	started time.Time
	mu      sync.Mutex
	buckets [hours]bucket
	secs    [60]second

	cpu      float64
	cpuTicks uint64
	cpuAt    time.Time
}

// Snapshot is what dashboards show: one cheap read of everything.
type Snapshot struct {
	UptimeSeconds int64   `json:"uptimeSeconds"`
	RSSBytes      int64   `json:"rssBytes"`
	CPUPercent    float64 `json:"cpuPercent"`
	Goroutines    int     `json:"goroutines"`
	P95Ms         float64 `json:"p95Ms"`
	Requests24h   int     `json:"requests24h"`
	RPS           [60]int `json:"rps"`
}

func New(started time.Time) *Recorder { return &Recorder{started: started} }

// Observe records one request. shortcut: capped samples per hour; switch to a histogram if traffic grows past ~50k req/day
func (r *Recorder) Observe(d time.Duration, at time.Time) {
	h := at.Unix() / 3600
	r.mu.Lock()
	defer r.mu.Unlock()
	b := &r.buckets[h%hours]
	if b.hour != h {
		*b = bucket{hour: h}
	}
	b.count++
	if len(b.samples) < maxSamples {
		b.samples = append(b.samples, d)
	}
	s := &r.secs[at.Unix()%60]
	if s.sec != at.Unix() {
		*s = second{sec: at.Unix()}
	}
	s.count++
}

// PerSecond returns request counts for the last 60 seconds, oldest first; the last element is now's second.
func (r *Recorder) PerSecond(now time.Time) [60]int {
	var out [60]int
	n := now.Unix()
	r.mu.Lock()
	defer r.mu.Unlock()
	for i := range out {
		sec := n - 59 + int64(i)
		if s := r.secs[sec%60]; s.sec == sec {
			out[i] = s.count
		}
	}
	return out
}

func (r *Recorder) Snapshot(now time.Time) Snapshot {
	r.mu.Lock()
	cpu := r.cpu
	r.mu.Unlock()
	return Snapshot{
		UptimeSeconds: int64(r.Uptime(now).Seconds()),
		RSSBytes:      RSSBytes(),
		CPUPercent:    cpu,
		Goroutines:    runtime.NumGoroutine(),
		P95Ms:         float64(r.P95(now).Microseconds()) / 1000,
		Requests24h:   r.Count(now),
		RPS:           r.PerSecond(now),
	}
}

func (r *Recorder) window(now time.Time, f func(b *bucket)) {
	h := now.Unix() / 3600
	r.mu.Lock()
	defer r.mu.Unlock()
	for i := range r.buckets {
		if b := &r.buckets[i]; b.count > 0 && b.hour > h-hours && b.hour <= h {
			f(b)
		}
	}
}

func (r *Recorder) P95(now time.Time) time.Duration {
	var all []time.Duration
	r.window(now, func(b *bucket) { all = append(all, b.samples...) })
	if len(all) == 0 {
		return 0
	}
	sort.Slice(all, func(i, j int) bool { return all[i] < all[j] })
	idx := (len(all)*95+99)/100 - 1
	return all[idx]
}

func (r *Recorder) Count(now time.Time) int {
	n := 0
	r.window(now, func(b *bucket) { n += b.count })
	return n
}

func (r *Recorder) Uptime(now time.Time) time.Duration { return now.Sub(r.started) }

// RSSBytes reads resident memory from /proc; 0 when unavailable (non-Linux).
func RSSBytes() int64 {
	b, err := os.ReadFile("/proc/self/statm")
	if err != nil {
		return 0
	}
	f := strings.Fields(string(b))
	if len(f) < 2 {
		return 0
	}
	pages, err := strconv.ParseInt(f[1], 10, 64)
	if err != nil {
		return 0
	}
	return pages * int64(os.Getpagesize())
}
