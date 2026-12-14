package httpapi

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/NeuroDev204/neuro.dev/api/internal/store"
)

const maxUpload = 512 * 1024

var (
	pngMagic = []byte("\x89PNG\r\n\x1a\n")
	onAttrRe = regexp.MustCompile(`[\s"'/]on[a-z]+\s*=`)
	svgBad   = []string{"<script", "javascript:", "<foreignobject", "<!entity", "<iframe", "<embed", "<object"}
	mimes    = map[string]string{".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml"}
)

// sniff identifies the file by content, never by the name the client gave.
func sniff(data []byte) (ext string, safe bool) {
	switch {
	case bytes.HasPrefix(data, pngMagic):
		return ".png", true
	case len(data) > 12 && string(data[:4]) == "RIFF" && string(data[8:12]) == "WEBP":
		return ".webp", true
	}
	head := strings.ToLower(strings.TrimSpace(strings.TrimPrefix(string(data[:min(len(data), 512)]), "\ufeff")))
	if strings.HasPrefix(head, "<svg") || strings.HasPrefix(head, "<?xml") {
		lower := strings.ToLower(string(data))
		if !strings.Contains(lower, "<svg") {
			return "", false
		}
		for _, bad := range svgBad {
			if strings.Contains(lower, bad) {
				return ".svg", false
			}
		}
		return ".svg", !onAttrRe.MatchString(lower)
	}
	return "", false
}

func (d server) upload(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxUpload+100*1024) // file plus multipart overhead
	if err := r.ParseMultipartForm(1 << 20); err != nil {
		var tooBig *http.MaxBytesError
		if errors.As(err, &tooBig) {
			writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
			return
		}
		writeErr(w, http.StatusBadRequest, "missing_file")
		return
	}
	f, _, err := r.FormFile("file")
	if err != nil {
		writeErr(w, http.StatusBadRequest, "missing_file")
		return
	}
	defer f.Close()
	data, err := io.ReadAll(io.LimitReader(f, maxUpload+1))
	if err != nil {
		writeErr(w, http.StatusBadRequest, "missing_file")
		return
	}
	if len(data) > maxUpload {
		writeErr(w, http.StatusRequestEntityTooLarge, "too_large")
		return
	}
	ext, safe := sniff(data)
	switch {
	case ext == "":
		writeErr(w, http.StatusUnsupportedMediaType, "unsupported_type")
		return
	case !safe:
		writeErr(w, http.StatusBadRequest, "unsafe_svg")
		return
	}
	sum := sha256.Sum256(data)
	name := hex.EncodeToString(sum[:])[:16] + ext
	if d.Storage == nil {
		writeErr(w, http.StatusServiceUnavailable, "storage_unavailable")
		return
	}
	if err := d.Storage.Put(r.Context(), name, data); err != nil {
		d.Log.Error("upload put", "err", err)
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}
	meta, _ := json.Marshal(map[string]string{"action": "upload", "file": name, "by": adminEmail(r)})
	d.record(r.Context(), store.Event{Type: "admin_action", Path: r.URL.Path, Meta: string(meta), CreatedAt: d.Now()})
	writeJSON(w, http.StatusCreated, map[string]string{"url": "/uploads/" + name})
}

func (d server) serveUpload(w http.ResponseWriter, r *http.Request) {
	if d.Storage == nil {
		http.NotFound(w, r)
		return
	}
	name := r.PathValue("name")
	f, err := d.Storage.Open(name)
	if err != nil {
		if !errors.Is(err, os.ErrNotExist) {
			d.Log.Debug("serve upload rejected", "name", name, "err", err)
		}
		http.NotFound(w, r)
		return
	}
	defer f.Close()
	ext := name[strings.LastIndexByte(name, '.'):]
	h := w.Header()
	h.Set("Content-Type", mimes[ext])
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Cache-Control", "public, max-age=31536000, immutable")
	if ext == ".svg" {
		h.Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'")
	}
	http.ServeContent(w, r, name, time.Time{}, f)
}
