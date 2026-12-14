package httpapi

import (
	"context"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

// record stores an event and pushes it to live dashboards.
// The pushed copy carries no visitor hash and no meta.
func (d server) record(ctx context.Context, e store.Event) error {
	if err := d.Store.InsertEvent(ctx, e); err != nil {
		return err
	}
	if d.Hub != nil {
		d.Hub.Publish("event", map[string]string{"type": e.Type, "path": e.Path, "at": e.CreatedAt.UTC().Format("2006-01-02T15:04:05Z")})
	}
	return nil
}
