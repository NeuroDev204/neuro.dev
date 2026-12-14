package metrics

import (
	"os"
	"strconv"
	"strings"
	"time"
)

const clockTicksPerSec = 100 // USER_HZ on Linux

// ParseStatTicks returns utime+stime (clock ticks) from a /proc/<pid>/stat line.
// The comm field may contain spaces and ')', so parsing starts after the last ')'.
func ParseStatTicks(stat string) (uint64, bool) {
	i := strings.LastIndexByte(stat, ')')
	if i < 0 {
		return 0, false
	}
	f := strings.Fields(stat[i+1:])
	if len(f) < 13 { // state is f[0] (field 3); utime/stime are fields 14/15 = f[11]/f[12]
		return 0, false
	}
	u, err1 := strconv.ParseUint(f[11], 10, 64)
	s, err2 := strconv.ParseUint(f[12], 10, 64)
	if err1 != nil || err2 != nil {
		return 0, false
	}
	return u + s, true
}

// cpuPercent is the share of one core used between two samples.
func cpuPercent(prev, cur uint64, t0, t1 time.Time) float64 {
	dt := t1.Sub(t0).Seconds()
	if dt <= 0 || cur < prev {
		return 0
	}
	return float64(cur-prev) / clockTicksPerSec / dt * 100
}

// SampleCPU reads this process's CPU time and stores the usage since the previous call.
// Call it from one goroutine on a fixed interval.
func (r *Recorder) SampleCPU(now time.Time) {
	b, err := os.ReadFile("/proc/self/stat")
	ticks, ok := ParseStatTicks(string(b))
	r.mu.Lock()
	defer r.mu.Unlock()
	if err != nil || !ok {
		r.cpu = 0
		return
	}
	if !r.cpuAt.IsZero() {
		r.cpu = cpuPercent(r.cpuTicks, ticks, r.cpuAt, now)
	}
	r.cpuTicks, r.cpuAt = ticks, now
}
