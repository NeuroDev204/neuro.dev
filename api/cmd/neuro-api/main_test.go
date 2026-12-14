package main

import (
	"context"
	"testing"
	"time"
)

// A restart must not postpone the daily jobs (IP erase, pruning): the first run happens at start.
func TestEveryRunsImmediately(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	ran := make(chan struct{}, 4)
	go every(ctx, time.Hour, func(context.Context) { ran <- struct{}{} })
	select {
	case <-ran:
	case <-time.After(time.Second):
		t.Fatal("job did not run at start")
	}
}
