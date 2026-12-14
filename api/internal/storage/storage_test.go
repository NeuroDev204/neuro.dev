package storage

import (
	"context"
	"io"
	"os"
	"path/filepath"
	"testing"
)

func TestLocalPutOpen(t *testing.T) {
	dir := t.TempDir()
	l, err := NewLocal(filepath.Join(dir, "uploads"))
	if err != nil {
		t.Fatal(err)
	}
	if err := l.Put(context.Background(), "0123456789abcdef.png", []byte("data")); err != nil {
		t.Fatal(err)
	}
	f, err := l.Open("0123456789abcdef.png")
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	if b, _ := io.ReadAll(f); string(b) != "data" {
		t.Fatalf("read %q", b)
	}
	if _, err := l.Open("ffffffffffffffff.png"); !os.IsNotExist(err) {
		t.Fatalf("missing file err=%v, want not-exist", err)
	}
}

func TestLocalRejectsBadNames(t *testing.T) {
	root := t.TempDir()
	l, _ := NewLocal(filepath.Join(root, "uploads"))
	for _, name := range []string{"../x.png", "a/b.png", ".png", "x.exe", "", "..%2Fx.png", "UPPER.png", "a b.png", "0123456789abcdef.PNG"} {
		if err := l.Put(context.Background(), name, []byte("x")); err == nil {
			t.Errorf("Put(%q) accepted", name)
		}
		if _, err := l.Open(name); err == nil || os.IsNotExist(err) {
			t.Errorf("Open(%q) err=%v, want a validation error", name, err)
		}
	}
	entries, _ := os.ReadDir(root)
	if len(entries) != 1 || entries[0].Name() != "uploads" {
		t.Fatalf("something was written outside uploads/: %v", entries)
	}
}
