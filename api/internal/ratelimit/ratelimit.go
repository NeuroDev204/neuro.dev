// Package ratelimit is a small fixed-window limiter.
package ratelimit

import (
	"sync"
	"time"
)

type window struct {
	minute int64
	count  int
}

type Limiter struct {
	mu        sync.Mutex
	perMinute int
	seen      map[string]window
}

// shortcut: in-memory, per-process; move to shared store if more than one instance
func New(perMinute int) *Limiter {
	return &Limiter{perMinute: perMinute, seen: map[string]window{}}
}

func (l *Limiter) Allow(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	m := now.Unix() / 60
	if len(l.seen) > 10000 {
		for k, w := range l.seen {
			if w.minute < m {
				delete(l.seen, k)
			}
		}
	}
	w := l.seen[key]
	if w.minute != m {
		w = window{minute: m}
	}
	if w.count >= l.perMinute {
		l.seen[key] = w
		return false
	}
	w.count++
	l.seen[key] = w
	return true
}
