// Package storage keeps uploaded files. Local disk today; an R2 implementation can satisfy the same interface later.
package storage

import (
	"context"
	"errors"
	"io"
	"os"
	"path/filepath"
	"regexp"
)

var ErrInvalidName = errors.New("invalid file name")

var nameRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,63}\.(png|webp|svg)$`)

type Storage interface {
	Put(ctx context.Context, name string, data []byte) error
	Open(name string) (io.ReadSeekCloser, error)
}

type Local struct{ dir string }

func NewLocal(dir string) (*Local, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	return &Local{dir: dir}, nil
}

func (l *Local) path(name string) (string, error) {
	if !nameRe.MatchString(name) {
		return "", ErrInvalidName
	}
	return filepath.Join(l.dir, name), nil
}

func (l *Local) Put(_ context.Context, name string, data []byte) error {
	p, err := l.path(name)
	if err != nil {
		return err
	}
	tmp, err := os.CreateTemp(l.dir, ".tmp-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return os.Rename(tmp.Name(), p) // atomic: readers never see a half-written file
}

func (l *Local) Open(name string) (io.ReadSeekCloser, error) {
	p, err := l.path(name)
	if err != nil {
		return nil, err
	}
	return os.Open(p)
}
