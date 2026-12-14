package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"strings"
	"time"
)

var (
	ErrConflict      = errors.New("slug already exists")
	ErrFeaturedLimit = errors.New("at most 4 featured published projects")
)

const maxFeatured = 4

func (s *Store) ListAllProjects(ctx context.Context) ([]Project, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT "+projectCols+" FROM projects ORDER BY sort_order, id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Project{}
	for rows.Next() {
		p, err := scanProject(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, p)
	}
	return out, rows.Err()
}

// checkFeatured runs inside the write transaction, so two concurrent writes cannot both slip past the cap.
func checkFeatured(tx *sql.Tx, p Project) error {
	if p.Status != "published" || !p.Featured {
		return nil
	}
	var n int
	if err := tx.QueryRow("SELECT COUNT(*) FROM projects WHERE status='published' AND featured=1 AND slug<>?", p.Slug).Scan(&n); err != nil {
		return err
	}
	if n >= maxFeatured {
		return ErrFeaturedLimit
	}
	return nil
}

func jsonText(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

func b2i(b bool) int {
	if b {
		return 1
	}
	return 0
}

func (s *Store) CreateProject(ctx context.Context, p Project, now time.Time) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err := checkFeatured(tx, p); err != nil {
		return err
	}
	ts := now.UTC().Format(time.RFC3339)
	_, err = tx.ExecContext(ctx, `INSERT INTO projects (slug,status,featured,sort_order,window_title,status_label_en,status_label_vi,
		title_en,title_vi,description_en,description_vi,role_en,role_vi,badges_en,badges_vi,rows,logo_url,site_url,source_url,created_at,updated_at)
		VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
		p.Slug, p.Status, b2i(p.Featured), p.SortOrder, p.WindowTitle, p.StatusLabel.EN, p.StatusLabel.VI,
		p.Title.EN, p.Title.VI, p.Description.EN, p.Description.VI, p.Role.EN, p.Role.VI,
		jsonText(orEmpty(p.Badges.EN)), jsonText(orEmpty(p.Badges.VI)), jsonText(orEmptyRows(p.Rows)),
		p.LogoURL, p.SiteURL, p.SourceURL, ts, ts)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") {
			return ErrConflict
		}
		return err
	}
	return tx.Commit()
}

func (s *Store) UpdateProject(ctx context.Context, p Project, now time.Time) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	var exists int
	if err := tx.QueryRow("SELECT COUNT(*) FROM projects WHERE slug=?", p.Slug).Scan(&exists); err != nil {
		return err
	}
	if exists == 0 {
		return ErrNotFound
	}
	if err := checkFeatured(tx, p); err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, `UPDATE projects SET status=?,featured=?,sort_order=?,window_title=?,status_label_en=?,status_label_vi=?,
		title_en=?,title_vi=?,description_en=?,description_vi=?,role_en=?,role_vi=?,badges_en=?,badges_vi=?,rows=?,
		logo_url=?,site_url=?,source_url=?,updated_at=? WHERE slug=?`,
		p.Status, b2i(p.Featured), p.SortOrder, p.WindowTitle, p.StatusLabel.EN, p.StatusLabel.VI,
		p.Title.EN, p.Title.VI, p.Description.EN, p.Description.VI, p.Role.EN, p.Role.VI,
		jsonText(orEmpty(p.Badges.EN)), jsonText(orEmpty(p.Badges.VI)), jsonText(orEmptyRows(p.Rows)),
		p.LogoURL, p.SiteURL, p.SourceURL, now.UTC().Format(time.RFC3339), p.Slug)
	if err != nil {
		return err
	}
	return tx.Commit()
}

func (s *Store) DeleteProject(ctx context.Context, slug string) error {
	res, err := s.db.ExecContext(ctx, "DELETE FROM projects WHERE slug=?", slug)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

func orEmpty(s []string) []string {
	if s == nil {
		return []string{}
	}
	return s
}

func orEmptyRows(r []Row) []Row {
	if r == nil {
		return []Row{}
	}
	return r
}
