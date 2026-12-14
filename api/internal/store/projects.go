package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
)

type Localized struct {
	EN string `json:"en"`
	VI string `json:"vi"`
}

type LocalizedList struct {
	EN []string `json:"en"`
	VI []string `json:"vi"`
}

type Row struct {
	Label string    `json:"label"`
	Badge Localized `json:"badge"`
}

type Project struct {
	Slug        string        `json:"slug"`
	Status      string        `json:"status"`
	Featured    bool          `json:"featured"`
	SortOrder   int           `json:"sortOrder"`
	WindowTitle string        `json:"windowTitle"`
	StatusLabel Localized     `json:"statusLabel"`
	Title       Localized     `json:"title"`
	Description Localized     `json:"description"`
	Role        Localized     `json:"role"`
	Badges      LocalizedList `json:"badges"`
	Rows        []Row         `json:"rows"`
	LogoURL     string        `json:"logoUrl"`
	SiteURL     string        `json:"siteUrl"`
	SourceURL   string        `json:"sourceUrl"`
	UpdatedAt   string        `json:"updatedAt"`
}

const projectCols = `slug, status, featured, sort_order, window_title, status_label_en, status_label_vi,
	title_en, title_vi, description_en, description_vi, role_en, role_vi,
	badges_en, badges_vi, rows, logo_url, site_url, source_url, updated_at`

type scanner interface{ Scan(dest ...any) error }

func scanProject(r scanner) (Project, error) {
	var p Project
	var featured int
	var bEN, bVI, rows string
	err := r.Scan(&p.Slug, &p.Status, &featured, &p.SortOrder, &p.WindowTitle, &p.StatusLabel.EN, &p.StatusLabel.VI,
		&p.Title.EN, &p.Title.VI, &p.Description.EN, &p.Description.VI, &p.Role.EN, &p.Role.VI,
		&bEN, &bVI, &rows, &p.LogoURL, &p.SiteURL, &p.SourceURL, &p.UpdatedAt)
	if err != nil {
		return p, err
	}
	p.Featured = featured == 1
	for _, f := range []struct {
		raw string
		dst any
	}{{bEN, &p.Badges.EN}, {bVI, &p.Badges.VI}, {rows, &p.Rows}} {
		if err := json.Unmarshal([]byte(f.raw), f.dst); err != nil {
			return p, err
		}
	}
	if p.Badges.EN == nil {
		p.Badges.EN = []string{}
	}
	if p.Badges.VI == nil {
		p.Badges.VI = []string{}
	}
	if p.Rows == nil {
		p.Rows = []Row{}
	}
	return p, nil
}

func (s *Store) ListPublished(ctx context.Context, featuredOnly bool) ([]Project, error) {
	q := "SELECT " + projectCols + " FROM projects WHERE status='published'"
	if featuredOnly {
		q += " AND featured=1"
	}
	rows, err := s.db.QueryContext(ctx, q+" ORDER BY sort_order, id")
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

func (s *Store) GetPublished(ctx context.Context, slug string) (Project, error) {
	p, err := scanProject(s.db.QueryRowContext(ctx,
		"SELECT "+projectCols+" FROM projects WHERE status='published' AND slug=?", slug))
	if errors.Is(err, sql.ErrNoRows) {
		return Project{}, ErrNotFound
	}
	return p, err
}
