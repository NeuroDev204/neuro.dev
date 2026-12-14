# Neuro API — Kế hoạch 1/3: Tách repo, đưa demo vào web, lõi Go API (local)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chia `neuro.dev` thành `web/` (Next, đã có GreenTech + Coral mới) và `api/` (Go). API công khai `/v1/projects`, `/v1/contact`, `/v1/events`, `/v1/stats` chạy ở local bằng `make dev`.

**Architecture:**
- Một binary Go (`net/http` của Go 1.22+, `slog`).
- SQLite qua `modernc.org/sqlite`, một kết nối ghi, chế độ WAL. Migration dạng SQL nhúng vào binary.
- Gửi mail qua interface `mail.Mailer`: chế độ `log` ở local, `resend` ở production.
- Next giữ nguyên, chỉ đổi chỗ sang `web/`. Next chưa gọi API trong kế hoạch này.

**Tech Stack:** Go 1.26 (đã cài), `modernc.org/sqlite`, Next 16 / React 19 / Tailwind 4 (có sẵn).

**Spec:** `docs/superpowers/specs/2026-12-14-go-backend-admin-design.md`

**Các kế hoạch sau** (viết khi kế hoạch này xong):
- 2/3: Admin, gồm xác thực dev/Access, CRUD dự án, upload logo, dashboard.
- 3/3: Next đọc API, gồm `/projects`, `/projects/[slug]`, route contact + fallback, beacon, revalidate, thẻ "Neuro API".
- Triển khai lên máy nhà và Litestream → R2 đã hoãn theo spec mục 14.

## Global Constraints

- Không push. Chủ site phải đặt Vercel Root Directory = `web` trước (spec §13).
- Làm trên nhánh mới `feat/go-backend`, tách từ `feat/light-studio-redesign`. Chỉ commit khi chủ site đã đồng ý cho commit theo từng task.
- Module Go: `github.com/NeuroDev204/neuro.dev/api`. Chỉ thêm đúng một dependency ngoài là `modernc.org/sqlite`, ngoài ra chỉ dùng thư viện chuẩn.
- Pragma khi mở DB: `journal_mode=WAL`, `synchronous=FULL`, `busy_timeout=5000`, `foreign_keys=ON`.
- Không lưu IP thô. `visitor_hash` = hex(HMAC-SHA256(secret, ngày UTC "2006-01-02")) dùng làm khóa để băm `ip + "|" + ua`.
- Giới hạn khi nhận dữ liệu liên hệ:
  - Body tối đa 16 KB.
  - Email: `net/mail` parse được và tối đa 254 ký tự.
  - Name: 1–100 ký tự (đếm theo rune).
  - Message: 1–5000 ký tự (đếm theo rune).
- Danh sách giá trị hợp lệ (bản EN, đúng như `ContactBeat` đang gửi):
  - `projectType`: "AI Feature", "Backend / API", "Full MVP", "Full-time Role", "Collaboration".
  - `budget`: "< $1k", "$1k–3k", "$3k–8k", "$8k+", "Not specified".
  - `timeline`: "ASAP", "1–3 months", "Flexible", "Not specified".
- Biến môi trường (mặc định trong ngoặc):
  - `NEURO_ADDR` (`127.0.0.1:8080`), `NEURO_DB_PATH` (`./data/neuro.db`).
  - `NEURO_API_KEY` (bắt buộc), `NEURO_HASH_SECRET` (bắt buộc).
  - `NEURO_MAIL_MODE` (`log` hoặc `resend`). Khi là `resend` thì bắt buộc có `NEURO_RESEND_KEY`, `NEURO_MAIL_FROM`, `NEURO_MAIL_TO`.
  - `NEURO_ALLOWED_ORIGIN` (`https://neuro.io.vn`).
- Giữ dữ liệu: event `page_view` giữ 180 ngày; các loại khác giữ mãi.
- Không lộ secret: thêm `.env*`, `api/data/`, `api/bin/` vào `.gitignore` ở gốc.

## Review Focus

1. Gửi trùng (bấm hai lần, hoặc route Next gửi lại) phải chỉ ra **1 bản ghi và 1 email**. Test ở Task 5: `TestContactDuplicateKey`.
2. Dịch vụ mail lỗi thì tin nhắn **vẫn được lưu**, trả 201, `notified=false`, và lần quét gửi lại sẽ gửi được. Test ở Task 5: `TestContactMailFailureStillSaved`, `TestRetryPending`.
3. Body hỏng hoặc quá lớn (JSON sai, 17 KB, tên tiếng Việt có dấu và emoji) phải trả 400/413, không được 500. Tên có dấu phải được nhận. Test ở Task 5: `TestContactValidation` (bảng case).
4. Nhiều beacon cùng lúc với một contact không được gây lỗi "database is locked". Test ở Task 3: `TestConcurrentWrites` (50 goroutine).
5. Đóng rồi mở lại DB thì dữ liệu còn nguyên. Origin lạ không được nhận header CORS. Test ở Task 3: `TestReopenKeepsData`; Task 6: `TestEventsCORS`.

---

### Task 1: Tách repo thành `web/` và `api/`

**Files:**
- Move (git mv) vào `web/`: `app/ public/ package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs postcss.config.mjs .gitignore`
- Move (mv thường, không theo dõi bằng git): `node_modules/` → `web/node_modules/`. Xóa `.next/`, `tsconfig.tsbuildinfo`, `next-env.d.ts` ở gốc (sẽ tự sinh lại).
- Giữ ở gốc: `README.md docs/ skills-lock.json .superpowers/ .agents/`
- Create: `.gitignore` ở gốc với `.superpowers/`, `.agents/`, `.env*`, `api/data/`, `api/bin/`, `.DS_Store`

- [ ] **Step 1:** `git switch -c feat/go-backend`
- [ ] **Step 2:** Chạy các lệnh move ở trên. `git status` phải chỉ thấy rename và `.gitignore` mới, không có file nào bị xóa.
- [ ] **Step 3: Kiểm tra.** `cd web && npx tsc --noEmit && npm run lint && npm run build`. Kết quả mong đợi: cả ba exit 0.
- [ ] **Step 4: Commit.** `git commit -m "chore: move Next app into web/ for monorepo"`

### Task 2: Đưa demo đã duyệt vào `web/`

**Files:**
- Create: `web/app/components/beats/ClientBeat.tsx` (chép từ `/home/neuro/.claude-tmp/claude-1000/s/716185558948/scratchpad/neuro-demo/app/components/beats/ClientBeat.tsx`. Nếu thư mục demo đã mất, dựng lại theo spec §10.1 và Phụ lục A.)
- Create: `web/public/logos/greentech.png` (chép từ demo, hoặc tải `https://gtsol.vn/logo-mark.png`)
- Modify: `web/app/i18n/translations.ts`
  - Thêm `work.client` cho EN và VI, nội dung đúng Phụ lục A.
  - Thay khối `work.coral` bằng nội dung mới ở spec §10.1.
  - Thêm `"Freelance"` vào `nav.beats` ở index 4.
- Modify: `web/app/page.tsx`
  - Thêm `ClientBeat` dạng dynamic, `id: "client"`, đặt giữa `systems` và `capabilities`.
  - Đổi `jumpFnRef.current(5)` thành `jumpFnRef.current(6)`.
- Modify: `web/app/components/beats/SystemsBeat.tsx`: đổi `48 kHz · &lt; 6 ms` thành `48 kHz · float32`.

- [ ] **Step 1:** Áp các thay đổi trên. Cách nhanh nhất là chép 4 file từ thư mục demo vì demo dựng trên cùng commit. Kiểm tra bằng `diff` rằng ngoài các chỗ trên không có gì khác.
- [ ] **Step 2: Kiểm tra.** `grep -rni fxsound web/app` không ra kết quả. `cd web && npx tsc --noEmit && npm run lint && npm run build` đều exit 0. Kiểm tra `AssertExact` (EN và VI cùng cấu trúc) vẫn qua.
- [ ] **Step 3: Kiểm tra bằng mắt.** `npm run dev`, cuộn tới beat 5 "Freelance": thấy logo GreenTech, 5 dòng route, nút Visit. Nút "Start a project" ở Hero nhảy tới Contact.
- [ ] **Step 4: Commit.** `git commit -m "feat(web): add GreenTech client beat and refresh Coral copy"`

### Task 3: Khung Go, config, store và migration

**Files:**
- Create: `api/go.mod`, `api/cmd/neuro-api/main.go`
- Create: `api/internal/config/config.go`, `api/internal/config/config_test.go`
- Create: `api/internal/store/store.go`, `api/internal/store/store_test.go`
- Create: `api/internal/store/migrations/0001_init.sql`, `api/internal/store/migrations/0002_seed_greentech.sql`

**Interfaces:**
- Produces:
  - `config.Load(getenv func(string) string) (config.Config, error)`.
  - `Config{Addr, DBPath, APIKey, HashSecret, MailMode, ResendKey, MailFrom, MailTo, AllowedOrigin string}`.
  - `store.Open(path string) (*store.Store, error)`, `(*Store).Close() error`, `(*Store).DB() *sql.DB`.
  - `store.ErrNotFound`.

- [ ] **Step 1: Viết test cho config.** `TestLoadDefaults`:
  - Chỉ có `NEURO_API_KEY=k` và `NEURO_HASH_SECRET=s`.
  - Mong đợi: `Addr=="127.0.0.1:8080"`, `DBPath=="./data/neuro.db"`, `MailMode=="log"`, `AllowedOrigin=="https://neuro.io.vn"`.

  `TestLoadErrors` (bảng case, mỗi case phải trả lỗi):
  - Thiếu `NEURO_API_KEY`.
  - Thiếu `NEURO_HASH_SECRET`.
  - `NEURO_MAIL_MODE=resend` mà không có `NEURO_RESEND_KEY`.
  - `NEURO_MAIL_MODE=smtp`.
- [ ] **Step 2: Chạy test cho config.** `cd api && go test ./internal/config/`. Phải FAIL.
- [ ] **Step 3: Viết `config.Load`.** Test chạy lại phải PASS.
- [ ] **Step 4: Viết test cho store.**
  - `TestOpenAppliesPragmas`: `PRAGMA journal_mode` trả `wal`, `PRAGMA synchronous` trả `2`, `PRAGMA foreign_keys` trả `1`.
  - `TestMigrationsIdempotent`: mở cùng một file hai lần, không lỗi. `schema_migrations` có đúng 2 dòng.
  - `TestReopenKeepsData`: insert một event, `Close`, `Open` lại, đếm vẫn là 1.
  - `TestConcurrentWrites`: 50 goroutine, mỗi goroutine insert 20 dòng vào `events`. Không có lỗi nào, và tổng là 1000.
  - `TestSeedGreenTech`: có đúng một dự án `slug='greentech'`, `status='published'`, `featured=1`.
- [ ] **Step 5: Viết `store.Open`.**
  - Tạo thư mục cha của file DB nếu chưa có.
  - DSN của modernc là `file:<path>?_pragma=journal_mode(WAL)&_pragma=synchronous(FULL)&_pragma=busy_timeout(5000)&_pragma=foreign_keys(ON)`.
  - `SetMaxOpenConns(1)`: một kết nối là đủ với tải của portfolio và tránh lỗi khóa. Thêm comment `// shortcut: 1 conn serialises reads too; split read pool if p95 grows`.
  - Migration: `embed.FS` đọc `migrations/*.sql`, chạy theo thứ tự tên. Bảng `schema_migrations(version TEXT PRIMARY KEY)`. Mỗi file chạy trong một transaction.
- [ ] **Step 6: Viết `0001_init.sql`.** Gồm đúng 3 bảng theo spec §6, kèm các cột thêm ở Phụ lục A:
  - `projects`: cột `badges` và `rows` là `TEXT` chứa JSON, `featured INTEGER NOT NULL DEFAULT 0`. Badge có bản EN và VI riêng: `badges_en`, `badges_vi`.
  - `contacts`: có `idempotency_key TEXT UNIQUE NOT NULL`.
  - `events`: thêm `INDEX(type, created_at)`.
  - Thời gian lưu dạng `TEXT` RFC3339 UTC.

  Viết `0002_seed_greentech.sql` theo đúng Phụ lục A. Riêng `logo_url` để là `/uploads/greentech.png`; Kế hoạch 2 sẽ phục vụ file này.
- [ ] **Step 7: Chạy test cho store.** `go test -race ./internal/store/` phải PASS.
- [ ] **Step 8: Viết `main.go` tạm thời.** Load config, mở store, `ListenAndServe` với mux rỗng có `GET /healthz` trả `200 ok`. Tắt êm khi nhận SIGINT/SIGTERM, dùng `http.Server.Shutdown` với timeout 5 giây.
- [ ] **Step 9: Commit.** `git commit -m "feat(api): config, sqlite store with WAL and migrations"`

### Task 4: Dự án: `GET /v1/projects` và `GET /v1/projects/{slug}`

**Files:**
- Create: `api/internal/store/projects.go`, `api/internal/store/projects_test.go`
- Create: `api/internal/httpapi/server.go`, `api/internal/httpapi/projects.go`, `api/internal/httpapi/projects_test.go`

**Interfaces:**
- Consumes: `store.Store`, `config.Config`.
- Produces:
  - Struct `store.Project` với tag JSON camelCase: `slug, featured, sortOrder, windowTitle, statusLabel{en,vi}, title{en,vi}, description{en,vi}, role{en,vi}, badges{en,vi}, rows[{label, badge{en,vi}}], logoUrl, siteUrl, sourceUrl, updatedAt`. Kiểu cho các field song ngữ: `type Localized struct{EN, VI string}` và `type LocalizedList struct{EN, VI []string}`.
  - `(*Store).ListPublished(ctx, featuredOnly bool) ([]Project, error)`.
  - `(*Store).GetPublished(ctx, slug string) (Project, error)`.
  - `httpapi.Deps{Store *store.Store; Mailer mail.Mailer; Cfg config.Config; Log *slog.Logger; Now func() time.Time; Metrics *metrics.Recorder}`. Task 4 tạo đủ các field, field nào chưa dùng để nil.
  - `httpapi.New(d Deps) http.Handler`.

- [ ] **Step 1: Viết test cho store.**
  - `TestListPublishedOrdersAndFilters`: seed thêm một dự án draft và một dự án published có `featured=0, sort_order=5`. `ListPublished(false)` trả 2 dự án, greentech đứng đầu. `ListPublished(true)` chỉ trả greentech.
  - `TestGetPublishedDraftIsNotFound`: lấy dự án draft phải trả `errors.Is(err, store.ErrNotFound)`.
- [ ] **Step 2: Viết test cho HTTP.**
  - `TestProjectsJSON`: `GET /v1/projects` trả 200, header `Cache-Control: public, s-maxage=60`, `[0].title.vi` bằng "GreenTech Solution — website công ty điện mặt trời".
  - `TestProjectsFeaturedQuery`: thêm `?featured=1` thì chỉ còn các dự án featured.
  - `TestProjectBySlug404`: `GET /v1/projects/nope` trả 404 với body `{"error":"not_found"}`.
- [ ] **Step 3: Chạy test.** Phải FAIL. Viết code cho tới khi PASS.
  - Đường dẫn đăng ký kiểu `mux.HandleFunc("GET /v1/projects/{slug}", ...)`.
  - Mọi lỗi trả JSON `{"error": "<code>"}` qua một helper `writeJSON(w, status, v)`.
- [ ] **Step 4:** Gắn `httpapi.New` vào `main.go`. Test thủ công: `curl localhost:8080/v1/projects` thấy GreenTech.
- [ ] **Step 5: Commit.** `git commit -m "feat(api): public projects endpoints"`

### Task 5: Liên hệ: `POST /v1/contact`, mailer, gửi lại

**Files:**
- Create: `api/internal/mail/mail.go`, `api/internal/mail/resend.go`, `api/internal/mail/mail_test.go`
- Create: `api/internal/store/contacts.go`, `api/internal/store/contacts_test.go`
- Create: `api/internal/notify/notify.go`, `api/internal/notify/notify_test.go`
- Create: `api/internal/httpapi/contact.go`, `api/internal/httpapi/contact_test.go`

**Interfaces:**
- Produces:
  - `mail.Message{Subject, Text, ReplyTo string}` và `mail.Mailer interface{ Send(ctx context.Context, m Message) error }`.
  - `mail.LogMailer{Log *slog.Logger}`.
  - `mail.ResendMailer{APIKey, From, To, BaseURL string; Client *http.Client}`. `BaseURL` mặc định là `https://api.resend.com`. Gửi `POST /emails` với `{from, to:[To], subject, text, reply_to}`. Status khác 2xx thì trả error.
  - Struct `store.Contact{ID int64; IdempotencyKey, Name, Email, ProjectType, Budget, Timeline, Message, Source string; Notified bool; CreatedAt time.Time}`.
  - `(*Store).InsertContact(ctx, c Contact) (id int64, created bool, err error)`. Khi trùng `idempotency_key` thì trả id cũ và `created=false`.
  - `(*Store).PendingContacts(ctx, limit int) ([]Contact, error)` và `(*Store).MarkNotified(ctx, id int64) error`.
  - `notify.Contact(ctx, m mail.Mailer, c store.Contact) error`:
    - Tiêu đề: `[neuro.dev] <ProjectType> — <Name>`.
    - Nội dung: đủ các trường, mỗi trường một dòng.
    - `ReplyTo` = email người gửi.
  - `notify.RetryPending(ctx, st *store.Store, m mail.Mailer) (sent int, err error)`.

- [ ] **Step 1: Viết test.**
  - `TestResendMailerSendsJSON`: chạy `httptest.Server`, kiểm tra header `Authorization: Bearer <key>`, body có `reply_to`. Server trả 500 thì `Send` phải trả error.
  - `TestInsertContactIdempotent`: gọi `InsertContact` hai lần với cùng key. Lần hai trả `created=false` và cùng id. Bảng chỉ có 1 dòng.
  - `TestRetryPending`:
    - Lần 1: một mailer giả trả lỗi. Kết quả `sent=0`, `notified` vẫn là 0.
    - Lần 2: đổi sang mailer giả trả OK. Kết quả `sent=1`, `notified=1`.
- [ ] **Step 2: Viết test cho HTTP.**
  - `TestContactRequiresAPIKey`: thiếu key hoặc sai key đều trả 401. So sánh key bằng `subtle.ConstantTimeCompare`.
  - `TestContactCreated`: body hợp lệ trả 201 `{"id":1}`. Mailer giả nhận đúng 1 message, `ReplyTo` = email người gửi.
  - `TestContactDuplicateKey`: gửi lại đúng body đó trả 200 `{"id":1,"duplicate":true}`. Mailer vẫn chỉ nhận 1 message.
  - `TestContactMailFailureStillSaved`: mailer lỗi vẫn trả 201. Bản ghi có `notified=0`.
  - `TestContactValidation` (bảng case):

    | Đầu vào | Mong đợi |
    |---|---|
    | JSON hỏng | 400 `invalid_json` |
    | Body 17 KB | 413 |
    | Email `abc` | 400 `email` |
    | Name rỗng | 400 `name` |
    | Name 101 rune | 400 `name` |
    | Message 5001 rune | 400 `message` |
    | `projectType` = "Other" | 400 `projectType` |
    | `budget` = "1M" | 400 `budget` |
    | `idempotencyKey` không phải UUID | 400 `idempotencyKey` |
    | Name "Phạm Văn Sỹ 🚀" | 201 |
- [ ] **Step 3: Chạy test.** Phải FAIL. Viết code cho tới khi PASS.
  - Body request gồm các field JSON: `idempotencyKey, name, email, projectType, budget, timeline, message`.
  - Dùng `http.MaxBytesReader` với giới hạn 16 KB.
  - Thứ tự xử lý: lưu trước, rồi mới gọi `notify.Contact`. Gửi được thì `MarkNotified`. Gửi lỗi thì ghi log ở mức warn.
  - Validate UUID bằng regex `^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`, không phân biệt hoa thường.
- [ ] **Step 4:** Trong `main.go`, chọn mailer theo `MailMode`. Thêm vòng lặp nền gọi `RetryPending` mỗi 5 phút. Vòng lặp dừng khi `ctx` bị hủy.
- [ ] **Step 5: Commit.** `git commit -m "feat(api): contact intake with idempotency, mail and retry"`

### Task 6: Event: `POST /v1/events`, CORS, giới hạn tần suất, băm khách

**Files:**
- Create: `api/internal/store/events.go` (`InsertEvent`, `CountSince`, `PruneEvents`), `api/internal/store/events_test.go`
- Create: `api/internal/privacy/hash.go`, `api/internal/privacy/hash_test.go`
- Create: `api/internal/ratelimit/ratelimit.go`, `api/internal/ratelimit/ratelimit_test.go`
- Create: `api/internal/httpapi/events.go`, `api/internal/httpapi/events_test.go`

**Interfaces:**
- Produces:
  - `store.Event{Type, Path, Meta, VisitorHash string; CreatedAt time.Time}`.
  - `(*Store).InsertEvent(ctx, e Event) error`.
  - `(*Store).CountSince(ctx, typ string, since time.Time) (int, error)`.
  - `(*Store).PruneEvents(ctx, typ string, before time.Time) (int64, error)`.
  - `privacy.VisitorHash(secret, ip, ua string, now time.Time) string`.
  - `ratelimit.New(perMinute int) *Limiter` và `(*Limiter).Allow(key string, now time.Time) bool`.
  - `httpapi.clientIP(r *http.Request) string`: ưu tiên `CF-Connecting-IP`, không có thì dùng `RemoteAddr` (bỏ phần port). Dùng chung cho Kế hoạch 2.

- [ ] **Step 1: Viết test.**
  - `TestVisitorHashRotatesDaily`:
    - Cùng ip/ua, cùng ngày: hash giống nhau.
    - Sang ngày sau: hash khác.
    - Hash không chứa chuỗi IP.
  - `TestLimiter`: lần gọi thứ 61 trong cùng một phút bị từ chối. Sau 60 giây thì được nhận lại.
    - Viết theo kiểu cửa sổ cố định mỗi phút, mỗi key một bộ đếm. Dọn các key cũ khi map có hơn 10k key.
    - Thêm comment `// shortcut: in-memory, per-process; move to shared store if more than one instance`.
  - `TestPruneEvents`: một `page_view` 181 ngày tuổi bị xóa. Một `page_view` 179 ngày tuổi và một `error` 400 ngày tuổi được giữ.
- [ ] **Step 2: Viết test cho HTTP.**
  - `TestEventsAccepts`: body `{"type":"page_view","path":"/"}` gửi với `Content-Type: text/plain` (đúng kiểu `sendBeacon` gửi) trả 204. Đếm được 1 event.
  - `TestEventsRejectsType`: type `admin_action` trả 400.
  - `TestEventsCORS`:
    - `OPTIONS` với Origin `https://neuro.io.vn` trả 204, header `Access-Control-Allow-Origin: https://neuro.io.vn`.
    - Origin `https://evil.example` thì không có header đó.
  - `TestEventsRateLimited`: request thứ 61 từ cùng IP trả 429.
- [ ] **Step 3: Chạy test.** Phải FAIL. Viết code cho tới khi PASS.
  - `path` tối đa 512 ký tự. Body tối đa 2 KB.
  - Chỉ nhận type `page_view` và `contact_click`.
- [ ] **Step 4:** Trong `main.go`, thêm job chạy mỗi 24 giờ: `PruneEvents(ctx, "page_view", now-180d)`.
- [ ] **Step 5: Commit.** `git commit -m "feat(api): events beacon with CORS, rate limit and daily-salted hash"`

### Task 7: Log request, chỉ số, `GET /v1/stats`

**Files:**
- Create: `api/internal/metrics/metrics.go`, `api/internal/metrics/metrics_test.go`
- Create: `api/internal/httpapi/middleware.go`, `api/internal/httpapi/stats.go`, `api/internal/httpapi/stats_test.go`

**Interfaces:**
- Produces:
  - `metrics.New(started time.Time) *Recorder`.
  - `(*Recorder).Observe(d time.Duration, at time.Time)`.
  - `(*Recorder).P95(now time.Time) time.Duration`.
  - `(*Recorder).Count(now time.Time) int`.
  - `metrics.RSSBytes() int64`: đọc `/proc/self/statm`, nhân với page size. Không đọc được thì trả 0.

- [ ] **Step 1: Viết test.**
  - `TestP95`: 100 lần Observe 1..100 ms trong cùng giờ thì `P95` = 95 ms. Một lần Observe 25 giờ trước không được tính.
    - Cách làm: 24 ô theo giờ, mỗi ô giữ tối đa 2048 mẫu, tính p95 bằng cách sort khi được gọi.
    - Thêm comment `// shortcut: capped samples per hour; switch to a histogram if traffic grows past ~50k req/day`.
  - `TestStatsShape`: `GET /v1/stats` trả 200 với các key `uptimeSeconds, rssBytes, p95Ms, requests24h, projects`. `projects` = 1. Không có key nào chứa email hoặc IP.
  - `TestMiddlewareRecovers`: handler panic thì trả 500 `{"error":"internal"}` và ghi một event `error`. Server không chết.
- [ ] **Step 2: Chạy test.** Phải FAIL. Viết code cho tới khi PASS.
  - Middleware bọc mọi route theo thứ tự request-id → recover → log → metrics.
  - Mỗi request ghi một dòng `slog` JSON với các field `method path status dur_ms req_id`.
  - Không đưa `/healthz` vào metrics.
- [ ] **Step 3: Commit.** `git commit -m "feat(api): request logging, p95 metrics and public stats"`

### Task 8: `make dev`, CI, README

**Files:**
- Create: `Makefile` (ở gốc), `api/.env.example`, `api/README.md`
- Create: `.github/workflows/api.yml`, `.github/workflows/web.yml`
- Modify: `README.md` ở gốc: thêm phần cấu trúc `web/` và `api/`, và cách chạy `make dev`.

- [ ] **Step 1: Viết `Makefile`.**
  - Target `dev-api`: `cd api && NEURO_API_KEY=dev-key NEURO_HASH_SECRET=dev-secret NEURO_MAIL_MODE=log NEURO_ALLOWED_ORIGIN=http://localhost:3000 go run ./cmd/neuro-api`.
  - Target `dev-web`: `cd web && npm run dev`.
  - `dev` chạy cả hai bằng `$(MAKE) -j2 dev-api dev-web`.
  - Target `test`: `cd api && go vet ./... && go test -race ./...`.
- [ ] **Step 2: Viết hai workflow CI.**
  - `api.yml`: chạy khi `paths: ["api/**"]`. Dùng `actions/setup-go` với `go-version-file: api/go.mod`, rồi `go vet`, `go test -race`, `go build`. Thêm job `gitleaks/gitleaks-action@v2`.
  - `web.yml`: chạy khi `paths: ["web/**"]`, `working-directory: web`. Chạy `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- [ ] **Step 3: Viết `api/.env.example`.** Liệt kê đủ biến môi trường ở Global Constraints, giá trị để trống.
- [ ] **Step 4: Viết `api/README.md`.**
  - Sơ đồ ASCII lấy từ spec §5, danh sách endpoint, cách chạy local.
  - Bảng số đo để các ô trống. Điền RSS khi rảnh (đọc từ `/v1/stats`) và kích thước binary (`go build -ldflags="-s -w"`).
- [ ] **Step 5: Kiểm tra cuối.**
  - `make test` PASS.
  - `make dev` chạy lên, rồi kiểm tra:
    - `curl localhost:8080/v1/projects` thấy GreenTech.
    - `curl -X POST -H 'X-Api-Key: dev-key' -d '<body hợp lệ>' localhost:8080/v1/contact` trả 201, và log có dòng email ở chế độ `log`.
    - `curl localhost:8080/v1/stats` trả JSON.
    - `http://localhost:3000` vẫn hiện beat Freelance.
- [ ] **Step 6: Commit.** `git commit -m "chore: make dev, CI workflows, api README"`
