package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/auth"
	"github.com/NeuroDev204/neuro.dev/api/internal/config"
	"github.com/NeuroDev204/neuro.dev/api/internal/httpapi"
	"github.com/NeuroDev204/neuro.dev/api/internal/mail"
	"github.com/NeuroDev204/neuro.dev/api/internal/metrics"
	"github.com/NeuroDev204/neuro.dev/api/internal/notify"
	"github.com/NeuroDev204/neuro.dev/api/internal/realtime"
	"github.com/NeuroDev204/neuro.dev/api/internal/storage"
	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(log); err != nil {
		log.Error("fatal", "err", err)
		os.Exit(1)
	}
}

func run(log *slog.Logger) error {
	cfg, err := config.Load(os.Getenv)
	if err != nil {
		return err
	}
	st, err := store.Open(cfg.DBPath)
	if err != nil {
		return err
	}
	defer st.Close()

	uploads, err := storage.NewLocal(cfg.UploadDir)
	if err != nil {
		return err
	}
	hub := realtime.NewHub(10)
	rec := metrics.New(time.Now())
	var mailer mail.Mailer = mail.LogMailer{Log: log}
	if cfg.MailMode == "resend" {
		mailer = mail.ResendMailer{APIKey: cfg.ResendKey, From: cfg.MailFrom, To: cfg.MailTo}
	}

	var access *auth.Access
	if cfg.AuthMode == "access" {
		access = auth.NewAccess(auth.AccessConfig{TeamDomain: cfg.AccessTeamDomain, AUD: cfg.AccessAUD, Email: cfg.AdminEmail}, nil)
	} else {
		log.Warn("NEURO_AUTH_MODE=dev: admin API is open to this machine only", "addr", cfg.Addr)
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	deps := httpapi.Deps{Store: st, Access: access, Mailer: mailer, Metrics: rec, Hub: hub, Storage: uploads, Cfg: cfg, Log: log, Now: time.Now}
	srv := &http.Server{
		Addr:              cfg.Addr,
		Handler:           httpapi.New(deps),
		ReadHeaderTimeout: 5 * time.Second,
	}
	go every(ctx, 5*time.Minute, func(ctx context.Context) {
		if n, err := notify.RetryPending(ctx, st, mailer); err != nil {
			log.Error("retry pending contacts", "err", err)
		} else if n > 0 {
			log.Info("resent contact emails", "count", n)
		}
	})

	go every(ctx, 24*time.Hour, func(ctx context.Context) {
		if n, err := st.PruneEvents(ctx, "page_view", time.Now().AddDate(0, 0, -180)); err != nil {
			log.Error("prune page_view events", "err", err)
		} else if n > 0 {
			log.Info("pruned old page_view events", "count", n)
		}
		if n, err := st.ForgetIPs(ctx, time.Now().AddDate(0, 0, -30)); err != nil {
			log.Error("forget old IPs", "err", err)
		} else if n > 0 {
			log.Info("erased IP and User-Agent from old sessions", "count", n)
		}
		if n, err := st.PruneSessions(ctx, time.Now().AddDate(0, 0, -180)); err != nil {
			log.Error("prune sessions", "err", err)
		} else if n > 0 {
			log.Info("pruned old sessions", "count", n)
		}
	})

	go every(ctx, 2*time.Second, func(ctx context.Context) {
		now := time.Now()
		rec.SampleCPU(now)
		hub.Publish("metrics", httpapi.LiveSnapshot(ctx, deps, now))
	})

	srv.RegisterOnShutdown(hub.Close) // open dashboards must not hold Shutdown hostage
	errc := make(chan error, 1)
	go func() { errc <- srv.ListenAndServe() }()
	log.Info("listening", "addr", cfg.Addr)

	select {
	case err := <-errc:
		return err
	case <-ctx.Done():
	}
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

// every runs fn once now, then each interval, until ctx is cancelled. Running at start keeps a
// restart from postponing the daily jobs (IP erase, pruning) by another day.
func every(ctx context.Context, interval time.Duration, fn func(context.Context)) {
	t := time.NewTicker(interval)
	defer t.Stop()
	if ctx.Err() == nil {
		fn(ctx)
	}
	for {
		select {
		case <-ctx.Done():
			return
		case <-t.C:
			fn(ctx)
		}
	}
}
