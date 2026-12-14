# neuro-api

Go backend for neuro.io.vn: public projects API, contact intake, event beacon, stats.
Spec: [docs/superpowers/specs/2026-12-14-go-backend-admin-design.md](../docs/superpowers/specs/2026-12-14-go-backend-admin-design.md)

```
Visitor ─► neuro.io.vn (Next, Vercel)
              │  /v1/projects (cached), /v1/events (beacon), /v1/contact (via Next route)
              ▼
        Cloudflare Tunnel ─► neuro-api (Go, one binary) ─► SQLite (WAL) ─► Litestream ─► R2   (planned)
```

## Run locally

```bash
make dev-api          # from the repo root; API on http://127.0.0.1:8080
make test             # go vet + go test -race
```

Settings come from environment variables, see [.env.example](.env.example). `NEURO_API_KEY` and `NEURO_HASH_SECRET` are required; `NEURO_MAIL_MODE=log` prints emails instead of sending them.

## Endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/v1/projects` | published projects, `?featured=1` to filter |
| GET | `/v1/projects/{slug}` | one published project, 404 otherwise |
| POST | `/v1/contact` | needs `X-Api-Key`; saves first, then emails; idempotent by `idempotencyKey`; optional `sid` (UUID) links the message to the visit; same email (lowercased) = same customer |
| POST | `/v1/events` | `page_view` / `contact_click` / `project_click` (`slug`, `target` = `site`\|`source`); optional `sid` (UUID from sessionStorage), `ref`, `screen` (`390x844`), `lang`; CORS limited to `NEURO_ALLOWED_ORIGIN`; 60 req/min per IP; blocked IPs get 204 and nothing is stored |
| GET | `/v1/stats` | uptime, RSS, p95 latency, request count, project count |
| GET | `/healthz` | liveness |

## Admin API (`/admin/v1/*`)

Every route is guarded by `requireAdmin`: a Cloudflare Access JWT (`NEURO_AUTH_MODE=access`) or, for local work only, a dev stub (`NEURO_AUTH_MODE=dev`, refuses to start unless `NEURO_ADDR` is loopback). Anything that is not GET/HEAD/OPTIONS must send `Origin: <NEURO_ADMIN_ORIGIN>`.

| Method | Path | Notes |
|---|---|---|
| GET | `/admin/v1/me` | who am I |
| GET | `/admin/v1/stream` | Server-Sent Events, see below |
| GET | `/admin/v1/overview` | `today`, `yesterday`, `last7Days` (in `NEURO_TZ`), unsent emails, `contactSources`, `system` (snapshot + `onlineNow`, `sseClients`, `dbBytes`) |
| GET | `/admin/v1/timeseries?type=&days=` | zero-filled daily counts, 1–90 days |
| GET | `/admin/v1/top-paths?days=&limit=` | page views per path, query strings stripped |
| GET | `/admin/v1/events?type=&limit=&before=` | newest first |
| GET | `/admin/v1/contacts?limit=&before=` | `{items, next}`; includes emails |
| GET | `/admin/v1/contacts/export.csv` | formula-safe CSV |
| POST | `/admin/v1/contacts/import?source=fallback-import\|formspree-import` | JSON array, max 500; never emails |
| GET/POST | `/admin/v1/projects` | list incl. drafts / create |
| PUT/DELETE | `/admin/v1/projects/{slug}` | at most 4 featured published projects |
| GET | `/admin/v1/projects/stats?days=7` | per slug (drafts too): daily `views` of `/projects/<slug>`, oldest first, and `clicks` |
| GET | `/admin/v1/sessions?filter=all\|vn\|world\|mobile\|bot&limit=&before=` | visits, newest first, `{items, next}`; includes IP for 30 days |
| GET | `/admin/v1/sessions/summary?hours=24` | totals and top 5 places, devices, browsers, referrers |
| GET/DELETE | `/admin/v1/sessions/{sid}` | one visit with pages and seconds on each, `customerId` / erase it and its events |
| GET | `/admin/v1/sessions/export.csv` | last 30 days, max 5000 rows, formula-safe |
| GET/POST | `/admin/v1/blocked-ips` | list / block `{"ip"}` (beacon only) |
| DELETE | `/admin/v1/blocked-ips/{ip}` | unblock |
| GET | `/admin/v1/customers?status=` | `new\|contacted\|talking\|won\|closed`, max 500, latest first |
| GET/PATCH | `/admin/v1/customers/{id}` | detail with messages and timeline / `{"status"?, "notes"?}` (notes ≤ 5000 chars) |
| POST | `/admin/v1/uploads` | multipart `file`; PNG, WebP or SVG up to 512 KB |
| GET | `/uploads/{name}` | public, immutable |

### Live stream

`GET /admin/v1/stream` keeps one connection open (max 10 clients, `: ping` every 15 s). Three kinds of message:

```
event: metrics     every 2 s   {"uptimeSeconds":2,"rssBytes":14127104,"cpuPercent":0,"goroutines":10,"p95Ms":0.05,"requests24h":1,"rps":[…60 numbers…],"onlineNow":1,"sseClients":1,"dbBytes":122880}
event: event       each stored event   {"type":"page_view","path":"/","at":"2026-12-14T07:39:15Z"}
event: contact     each new message    {"id":1,"name":"…","projectType":"Full MVP","at":"…"}
```

Local: `make dev-api` starts in dev auth mode; try `curl -N localhost:8080/admin/v1/stream`.

## Personal data

- Raw IP and User-Agent live only in `sessions`, for the dashboard's visit pages. The daily job erases both after 30 days and deletes sessions after 180 days.
- Events carry only a daily pseudonym (`visitor_hash`) and the `sid`; never an IP.
- Referrers keep the host only (`www.google.com`); paths and queries can carry personal data.
- Location (country, region, city, coordinates, time zone) comes from Cloudflare. Turn on the Managed Transform "Add visitor location headers" for the zone; without it these fields stay empty. No ISP is stored.
- The site must show a privacy notice (Nghị định 13/2023) before the beacon sends `sid`.

## Measured

| Metric | Value |
|---|---|
| RSS idle | ~14.8 MB; ~15.9 MB with one live-stream client attached (fresh start, 2026-12-14; re-check after a day running) |
| Binary size (`go build -ldflags="-s -w"`) | 12.0 MB |
| p95 latency (24 h) | _fill in from `/v1/stats`_ |
| Restore from backup | _not yet: Litestream is planned_ |
