package httpapi

import (
	"context"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/metrics"
)

// Live is what the dashboard's system card shows; Snapshot is embedded so the JSON stays flat.
type Live struct {
	metrics.Snapshot
	OnlineNow  int   `json:"onlineNow"`
	SSEClients int   `json:"sseClients"`
	DBBytes    int64 `json:"dbBytes"`
}

// LiveSnapshot never fails: a database error is logged and its number left at 0.
func LiveSnapshot(ctx context.Context, d Deps, now time.Time) Live {
	l := Live{Snapshot: d.Metrics.Snapshot(now), DBBytes: d.Store.SizeBytes()}
	if d.Hub != nil {
		l.SSEClients = d.Hub.Clients()
	}
	n, err := d.Store.OnlineNow(ctx, now.Add(-5*time.Minute))
	if err != nil {
		d.Log.Error("online now", "err", err)
	}
	l.OnlineNow = n
	return l
}
