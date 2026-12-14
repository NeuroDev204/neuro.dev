# Neuro API — Kế hoạch 2a/3: Go admin API và realtime (local)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Go phục vụ mọi thứ mà dashboard cần: xác thực admin, luồng realtime SSE, API đọc số liệu, CRUD dự án, upload logo, nhập tin nhắn. Giao diện (`admin/`) làm ở kế hoạch 2b.

**Architecture:** Mọi route admin nằm dưới `/admin/v1/*` sau middleware `requireAdmin` (dev hoặc Cloudflare Access JWT) và kiểm tra Origin cho request ghi. Mọi event ghi qua một hàm `record` vừa lưu DB vừa phát lên `realtime.Hub`. Một goroutine lấy mẫu số liệu hệ thống mỗi 2 giây và phát `metrics`.

**Tech Stack:** Go 1.26, chỉ thư viện chuẩn (kể cả `crypto/rsa` cho JWT) + `modernc.org/sqlite` đã có.

**Spec:** `docs/superpowers/specs/2026-12-14-go-backend-admin-design.md` (§9 và §18). Kế hoạch trước: `docs/superpowers/plans/2026-12-14-go-backend-1-foundation.md` (đã xong; code ở `api/`).

## Global Constraints

- Không commit và không push cho tới khi chủ site yêu cầu. Làm tiếp trên nhánh `feat/go-backend`.
- Không thêm dependency Go mới. Mọi JSON dùng key camelCase.
- Mọi route dưới `/admin/v1/` đi qua `requireAdmin`. Route công khai không đổi hành vi (các test hiện có vẫn phải xanh).
- Request không phải GET/HEAD/OPTIONS tới `/admin/v1/*` phải có header `Origin` đúng bằng `Config.AdminOrigin`, sai thì 403 `bad_origin`.
- Biến môi trường mới (mặc định trong ngoặc):
  - `NEURO_AUTH_MODE` (`access`; giá trị hợp lệ `access` hoặc `dev`)
  - `NEURO_ACCESS_TEAM_DOMAIN` (ví dụ `myteam.cloudflareaccess.com`), `NEURO_ACCESS_AUD`, `NEURO_ADMIN_EMAIL`: bắt buộc khi `access`
  - `NEURO_ADMIN_ORIGIN` (`https://admin.neuro.io.vn`)
  - `NEURO_UPLOAD_DIR` (`./data/uploads`)
  - `NEURO_TZ` (`Asia/Ho_Chi_Minh`)
- `NEURO_AUTH_MODE=dev` chỉ được phép khi `NEURO_ADDR` nghe trên loopback (`127.0.0.1`, `::1`, `localhost`); ngược lại `config.Load` trả lỗi.
- SSE: tối đa 10 client, nhắc `: ping` mỗi 15 giây, header `Cache-Control: no-cache`, `X-Accel-Buffering: no`. Tin SSE không bao giờ chứa `visitor_hash`.
- Upload: chỉ PNG, WebP, SVG; tối đa 512 KB; tên file = 16 ký tự hex đầu của SHA-256 nội dung + đuôi.
- Ngày (hôm nay, biểu đồ theo ngày) tính theo `Config.TZ` (`*time.Location`).
- Cập nhật `api/.env.example`, `api/README.md` (bảng endpoint admin) và `make dev-api` (đặt `NEURO_AUTH_MODE=dev NEURO_ADMIN_ORIGIN=http://localhost:3001`).

## Review Focus

1. JWT giả, hết hạn, sai `aud`, sai email, `alg:none`, chữ ký bị sửa đều không bao giờ tới được handler. Test ở Task 1.
2. POST/PUT/DELETE từ origin lạ hoặc không có `Origin` bị 403. Test ở Task 1.
3. Client SSE chậm hoặc ngắt giữa chừng không làm treo bên phát và không rò goroutine; client thứ 11 bị từ chối. Test ở Task 2.
4. Upload độc hại: tên file có `../`, SVG có `<script>`/`onload=`, file quá 512 KB, PNG giả đuôi. Test ở Task 6.
5. Xuất CSV không bị công thức độc (ô bắt đầu bằng `=`, `+`, `-`, `@`) và giới hạn "tối đa 4 dự án featured" không bị vượt khi hai request đến cùng lúc. Test ở Task 4 và Task 5.

---

### Task 1: Config, xác thực admin, CSRF, `GET /admin/v1/me`

**Files:**
- Modify: `api/internal/config/config.go`, `api/internal/config/config_test.go`
- Create: `api/internal/auth/access.go`, `api/internal/auth/access_test.go`
- Create: `api/internal/httpapi/admin.go`, `api/internal/httpapi/admin_test.go`
- Modify: `api/internal/httpapi/server.go` (đăng ký route admin), `api/cmd/neuro-api/main.go` (`import _ "time/tzdata"`)

**Interfaces:**
- Produces:
  - Các field mới của `config.Config`: `AuthMode, AccessTeamDomain, AccessAUD, AdminEmail, AdminOrigin, UploadDir string` và `TZ *time.Location`.
  - `auth.AccessConfig{TeamDomain, AUD, Email string}`.
  - `auth.NewAccess(c AccessConfig, client *http.Client) *Access`.
  - `(*Access).Verify(ctx context.Context, token string, now time.Time) (email string, err error)`: kiểm tra RS256 với JWKS tại `https://<TeamDomain>/cdn-cgi/access/certs`, `iss` bằng `https://<TeamDomain>`, `aud` (chuỗi hoặc mảng) chứa AUD, `exp` chưa qua, `email` bằng Email. JWKS được cache 1 giờ; `kid` lạ thì tải lại tối đa 1 lần mỗi phút. Thêm trường `JWKSURL string` trong `AccessConfig` (mặc định suy ra từ TeamDomain) để test trỏ về `httptest.Server`.
  - `server.requireAdmin(next http.Handler) http.Handler`: chế độ `dev` coi mọi request là `dev@localhost`; chế độ `access` đọc header `Cf-Access-Jwt-Assertion`, lỗi thì 403 `forbidden` (không nêu lý do). Kèm kiểm tra Origin ở trên. Đặt email vào context; `adminEmail(r *http.Request) string` đọc lại.
  - `Deps.Access *auth.Access` (nil khi `dev`).

- [ ] **Step 1: Viết test config.**
  - `TestLoadAdminDefaults`: `TZ.String()=="Asia/Ho_Chi_Minh"`, `AdminOrigin=="https://admin.neuro.io.vn"`, `UploadDir=="./data/uploads"`, `AuthMode=="dev"` khi truyền `NEURO_AUTH_MODE=dev` cùng `NEURO_ADDR=127.0.0.1:8080`.
  - `TestLoadAdminErrors` (bảng case, đều phải lỗi):
    - `NEURO_AUTH_MODE=dev` với `NEURO_ADDR=0.0.0.0:8080`.
    - Mặc định `access` mà thiếu `NEURO_ACCESS_TEAM_DOMAIN`, hoặc thiếu `NEURO_ACCESS_AUD`, hoặc thiếu `NEURO_ADMIN_EMAIL`.
    - `NEURO_AUTH_MODE=none`.
    - `NEURO_TZ=Nowhere/City`.
  - Các test cũ truyền thêm `NEURO_AUTH_MODE=dev` để vẫn hợp lệ.
- [ ] **Step 2: Chạy test.** `cd api && go test ./internal/config/`. Expected: FAIL.
- [ ] **Step 3: Cập nhật `config.Load`** cho đến khi PASS.
- [ ] **Step 4: Viết test JWT** (`auth`): sinh khóa RSA 2048 trong test, dựng `httptest.Server` trả JWKS, ký token bằng `crypto/rsa`. Các test, đều trả lỗi trừ `valid`:
  - `TestVerify` (bảng case): `valid`, `wrong aud`, `aud as array containing ours` (hợp lệ), `expired`, `wrong email`, `wrong iss`, `tampered payload`, `alg none`, `alg HS256`, `unknown kid`, `malformed (2 parts)`.
  - `TestJWKSCached`: gọi `Verify` hai lần chỉ tải JWKS một lần.
- [ ] **Step 5: Chạy test.** Expected: FAIL (chưa có package). Viết `auth.Access` cho đến khi PASS. Dùng `rsa.VerifyPKCS1v15` với SHA-256, giải mã JWKS `n`/`e` bằng `encoding/base64` RawURL và `math/big`.
- [ ] **Step 6: Viết test HTTP admin** (`httpapi`):
  - `TestAdminMeDev`: chế độ `dev`, `GET /admin/v1/me` trả 200 `{"email":"dev@localhost"}`.
  - `TestAdminAccessRejects` (bảng case): không có header; token rác; token hết hạn; token `aud` sai (cùng khóa test) đều 403 `{"error":"forbidden"}`. Token hợp lệ trả 200 với email đúng.
  - `TestAdminCSRF`: ở chế độ dev, `POST /admin/v1/me` (route chỉ để thử: dùng `mux.HandleFunc("POST /admin/v1/csrf-probe", ...)` được đăng ký chỉ trong test) với `Origin: https://evil.example` hoặc không có `Origin` trả 403 `bad_origin`; với `Origin` bằng `AdminOrigin` thì tới handler.
- [ ] **Step 7: Chạy test.** Expected: FAIL. Viết `requireAdmin`, đăng ký `GET /admin/v1/me`, cho đến khi PASS. `go test -race ./...` toàn bộ xanh.
- [ ] **Step 8:** Trong `main.go`, tạo `auth.NewAccess` khi `AuthMode=="access"`, và truyền vào `Deps`. Thêm các biến mới vào `api/.env.example`.

### Task 2: Hub realtime, `record`, luồng SSE

**Files:**
- Create: `api/internal/realtime/hub.go`, `api/internal/realtime/hub_test.go`
- Create: `api/internal/httpapi/record.go`, `api/internal/httpapi/stream.go`, `api/internal/httpapi/stream_test.go`
- Modify: `api/internal/httpapi/{contact,events,middleware}.go` (thay `d.Store.InsertEvent(...)` bằng `d.record(...)`), `server.go` (`Deps.Hub`), `main.go`

**Interfaces:**
- Produces:
  - `realtime.Message{Type string; Data []byte}` (Data là JSON đã mã hóa).
  - `realtime.NewHub(maxClients int) *Hub`.
  - `(*Hub).Subscribe() (ch <-chan Message, cancel func(), ok bool)`: kênh có đệm 32; `ok=false` khi đã đủ `maxClients`; `cancel` an toàn khi gọi nhiều lần.
  - `(*Hub).Publish(typ string, v any)`: không bao giờ chặn; client có kênh đầy bị ngắt (đóng kênh, gỡ khỏi hub).
  - `(*Hub).Clients() int`.
  - `server.record(ctx context.Context, e store.Event) error`: `InsertEvent`, rồi `Hub.Publish("event", {type, path, at})` (RFC3339). Không có visitor hash, không có meta.
  - `GET /admin/v1/stream` (sau `requireAdmin`).
  - `Deps.Hub *realtime.Hub`.

- [ ] **Step 1: Viết test hub.**
  - `TestPublishReachesAllSubscribers`: 2 client cùng nhận đủ tin theo thứ tự.
  - `TestSlowSubscriberDroppedWithoutBlocking`: client không đọc, phát 100 tin trong dưới 200 ms; kênh của client đó bị đóng; client đọc bình thường vẫn nhận đủ.
  - `TestMaxClients`: client thứ `max+1` nhận `ok=false`; sau khi một client `cancel` thì đăng ký lại được.
  - `TestCancelTwice`: gọi `cancel` hai lần không panic.
- [ ] **Step 2: Chạy test**, FAIL; viết `hub.go` cho tới khi PASS với `-race`.
- [ ] **Step 3: Viết test SSE** (`httptest.NewServer` để có kết nối thật, không dùng recorder):
  - `TestStreamDeliversRecordedEvent`: mở `GET /admin/v1/stream`, kiểm tra `Content-Type: text/event-stream` và `X-Accel-Buffering: no`; một `POST /v1/events` (page_view) làm luồng nhận một khối `event: event` có `"type":"page_view"`, không chứa chuỗi `visitor`.
  - `TestStreamContactEvent`: `POST /v1/contact` hợp lệ làm luồng nhận `event: contact` có tên người gửi, không có email.
  - `TestStreamClientDisconnectReleasesSlot`: mở rồi ngắt, đợi tối đa 1 giây cho `Hub.Clients()` về 0.
  - `TestStreamFullReturns503`: tạo hub `max=1`, kết nối thứ hai nhận 503 `{"error":"too_many_streams"}`.
  - `TestStreamRequiresAdmin`: chế độ access không có JWT trả 403.
- [ ] **Step 4: Chạy test**, FAIL; viết `record`, `stream` cho tới khi PASS. Handler gửi `retry: 3000` ở đầu, rồi vòng lặp select giữa kênh hub, ticker 15 giây (`: ping`), và `r.Context().Done()`. Dùng `http.NewResponseController(w).Flush()`. Ở `contact.go`, sau khi lưu xong publish `contact` với `{id, name, projectType, at}`.
- [ ] **Step 5:** Chạy lại `go test -race ./...`; các test cũ (events, contact, stats) vẫn xanh. Trong `main.go` tạo `realtime.NewHub(10)`.

### Task 3: Số liệu hệ thống, mẫu mỗi 2 giây, `GET /admin/v1/overview`

**Files:**
- Modify: `api/internal/metrics/metrics.go`, `api/internal/metrics/metrics_test.go`
- Create: `api/internal/metrics/cpu.go`, `api/internal/metrics/cpu_test.go`
- Create: `api/internal/httpapi/overview.go`, `api/internal/httpapi/overview_test.go`
- Modify: `api/internal/store/events.go` (hàm đếm), `api/internal/store/contacts.go`, `main.go`

**Interfaces:**
- Produces:
  - `(*Recorder).PerSecond(now time.Time) [60]int`: số request mỗi giây của 60 giây gần nhất, phần tử cuối là giây hiện tại. `Observe` cũng cộng vào vòng đệm này.
  - `metrics.ParseStatTicks(stat string) (ticks uint64, ok bool)`: tổng `utime+stime` (trường 14 và 15 của `/proc/self/stat`, tính sau dấu `)` cuối cùng vì tên tiến trình có thể chứa khoảng trắng).
  - `(*Recorder).SampleCPU(now time.Time)`: đọc `/proc/self/stat`, tính phần trăm của một lõi giữa hai lần gọi, lưu lại. Không đọc được thì lưu 0.
  - `type Snapshot struct{UptimeSeconds int64; RSSBytes int64; CPUPercent float64; Goroutines int; P95Ms float64; Requests24h int; RPS [60]int}` với tag JSON camelCase (`rps`).
  - `(*Recorder).Snapshot(now time.Time) Snapshot` (không tính CPU, chỉ đọc giá trị đã lưu).
  - `store.TodayCounts{PageViews, ContactClicks, Errors, Contacts, UnsentEmails int}` và `(*Store).CountsSince(ctx, since time.Time) (TodayCounts, error)` (`Contacts` đếm hàng `contacts` mới; `UnsentEmails` là số hàng `notified=0` bất kể thời gian).
  - `GET /admin/v1/overview` trả `{"today":{pageViews,contactClicks,errors,contacts},"unsentEmails":N,"system":Snapshot}`; "hôm nay" bắt đầu lúc 00:00 theo `Cfg.TZ`.

- [ ] **Step 1: Viết test.**
  - `TestPerSecond`: ở giây `t` quan sát 3 request, ở `t+2s` quan sát 1 request. `PerSecond(t+2s)` có `[57]==3, [58]==0, [59]==1`, phần còn lại bằng 0. Một request ở `t-61s` không được tính.
  - `TestParseStatTicks`: dòng mẫu `"123 (my proc) name) S 1 2 3 4 5 6 7 8 9 10 250 150 0 0 ..."` trả `400`; dòng thiếu trường trả `ok=false`.
  - `TestCountsSince` (store): dữ liệu gồm 2 page_view (một trước mốc), 1 contact_click, 1 error, 2 contacts (một `notified=0`) cho kết quả đúng; `UnsentEmails` bằng 1 dù cũ hay mới.
  - `TestOverviewShape` (HTTP): ở TZ `Asia/Ho_Chi_Minh`, một event lúc `2026-12-13T18:00:00Z` (01:00 ngày 14 giờ VN) với `Now=2026-12-14T12:00Z` được tính vào "hôm nay"; một event lúc `2026-12-13T16:00:00Z` (23:00 ngày 13 giờ VN) thì không.
- [ ] **Step 2: Chạy test**, FAIL; cài đặt cho tới khi PASS với `-race`.
- [ ] **Step 3:** Trong `main.go`, thêm vòng `every(ctx, 2*time.Second, ...)` gọi `SampleCPU` rồi `Hub.Publish("metrics", rec.Snapshot(now))`. Cập nhật `/v1/stats` để vẫn dùng `Recorder` như cũ (test cũ vẫn xanh).
- [ ] **Step 4: Kiểm tra bằng tay.** Chạy API, `curl -N localhost:8080/admin/v1/stream` (AUTH dev). Expected: mỗi 2 giây có một khối `event: metrics`.

### Task 4: API đọc: biểu đồ, trang hàng đầu, danh sách sự kiện, tin nhắn, CSV

**Files:**
- Create: `api/internal/store/reports.go`, `api/internal/store/reports_test.go`
- Create: `api/internal/httpapi/reports.go`, `api/internal/httpapi/reports_test.go`
- Modify: `api/internal/store/contacts.go` (thêm hàm liệt kê)

**Interfaces:**
- Produces:
  - `store.DayCount{Date string; Count int}`.
  - `(*Store).DailyCounts(ctx, typ string, days int, now time.Time, loc *time.Location) ([]DayCount, error)`: đủ `days` phần tử, tăng dần theo ngày, ngày không có dữ liệu bằng 0, ngày cuối là ngày của `now` theo `loc`. Gom nhóm trong Go (`// shortcut: bucketed in Go, fine below ~100k events in range; move to SQL if it grows`).
  - `store.PathCount{Path string; Count int}` và `(*Store).TopPaths(ctx, since time.Time, limit int) ([]PathCount, error)` (chỉ `page_view`; cắt phần `?query` khi đếm).
  - `store.EventRow{ID int64; Type, Path, Meta string; CreatedAt time.Time}` và `(*Store).ListEvents(ctx, typ string, limit int, beforeID int64) ([]EventRow, error)` (mới nhất trước; `typ` rỗng là mọi loại; `beforeID=0` là từ đầu). Không có `visitor_hash`.
  - `(*Store).ListContacts(ctx, limit int, beforeID int64) ([]Contact, error)` (mới nhất trước).
  - `GET /admin/v1/timeseries?type=page_view&days=30`, `GET /admin/v1/top-paths?days=7&limit=5`, `GET /admin/v1/events?type=&limit=50&before=`, `GET /admin/v1/contacts?limit=50&before=` (trả `{"items":[...],"next":id|null}`), `GET /admin/v1/contacts/export.csv`.
  - Giới hạn: `days` 1–90, `limit` 1–200, `type` phải là một loại event hợp lệ; sai thì 400 `invalid_param`.

- [ ] **Step 1: Viết test store.**
  - `TestDailyCountsZeroFilledInLocalDays`: 30 ngày, trong đó có event lúc `2026-12-13T18:00Z` (ngày 14 giờ VN), ngày không có dữ liệu bằng 0, phần tử cuối là `2026-12-14`.
  - `TestTopPathsStripsQuery`: `/?email=a@b.c` và `/` cộng chung vào `/`; kết quả không chứa `?`.
  - `TestListEventsPagination`: 5 event, `limit=2` rồi `before=<id cuối>` đi hết, không trùng, không sót.
  - `TestListContactsNewestFirst`.
- [ ] **Step 2: Viết test HTTP.**
  - `TestTimeseriesValidation` (bảng): `days=0`, `days=91`, `type=admin_action` (hợp lệ), `type=nope` (400).
  - `TestContactsListHasEmailOnlyBehindAdmin`: ở chế độ access, không JWT trả 403; có JWT thì thấy trường `email`.
  - `TestContactsCSV`: tên `=HYPERLINK("http://x","y")` xuất ra ô bắt đầu bằng dấu nháy đơn `'=HYPERLINK...` (áp dụng cho ô bắt đầu bằng `=`, `+`, `-`, `@`); `Content-Type: text/csv; charset=utf-8`; `Content-Disposition: attachment`; dòng đầu là tiêu đề cột; dùng `encoding/csv`; tên tiếng Việt có dấu giữ nguyên.
- [ ] **Step 3: Chạy test**, FAIL; cài đặt cho tới khi PASS (`go test -race ./...`).

### Task 5: CRUD dự án (admin)

**Files:**
- Create: `api/internal/store/projects_admin.go`, `api/internal/store/projects_admin_test.go`
- Create: `api/internal/httpapi/projects_admin.go`, `api/internal/httpapi/projects_admin_test.go`
- Modify: `api/internal/store/projects.go` (thêm `Status string json:"status"` vào `Project` và cột tương ứng; test công khai không đổi)

**Interfaces:**
- Produces:
  - `store.ErrConflict`, `store.ErrFeaturedLimit`.
  - `(*Store).ListAllProjects(ctx) ([]Project, error)` (cả draft, theo `sort_order, id`).
  - `(*Store).CreateProject(ctx, p Project, now time.Time) error`; slug trùng thì `ErrConflict`.
  - `(*Store).UpdateProject(ctx, p Project, now time.Time) error`; slug không có thì `ErrNotFound`. Không đổi slug.
  - `(*Store).DeleteProject(ctx, slug string) error`.
  - Cả `CreateProject` và `UpdateProject` kiểm tra giới hạn trong **cùng một transaction**: nếu kết quả có hơn 4 dự án `published` và `featured` thì trả `ErrFeaturedLimit`, không ghi gì.
  - `GET /admin/v1/projects`, `POST /admin/v1/projects` (201), `PUT /admin/v1/projects/{slug}`, `DELETE /admin/v1/projects/{slug}` (204). Body là JSON dạng `store.Project` (cùng tag với API công khai, thêm `status`).
  - Validation (lỗi trả 400 `{"error":"<field>"}`): slug `^[a-z0-9][a-z0-9-]{0,48}$`; `status` là `draft`/`published`; `title.en`/`title.vi` bắt buộc, tối đa 120 rune; description tối đa 600; role tối đa 160; badges tối đa 6 mục mỗi ngôn ngữ, mỗi mục tối đa 30; rows tối đa 8, `label` tối đa 40, mỗi badge tối đa 40; `siteUrl`/`sourceUrl` rỗng hoặc `http(s)` hợp lệ tối đa 300; `logoUrl` rỗng, hoặc bắt đầu bằng `/uploads/`, hoặc `https://`; `windowTitle` tối đa 60. Giới hạn đạt tối đa featured trả 409 `featured_limit`; slug trùng 409 `slug_taken`.
  - Mỗi thao tác ghi thành công gọi `record` với `admin_action` và `Meta` `{"action":"project.create|update|delete","slug":"...","by":"<email>"}`.

- [ ] **Step 1: Viết test store.**
  - `TestCreateAndGetRoundTrip`: tạo dự án đủ trường tiếng Việt có dấu, đọc lại bằng `GetPublished` (khi published) khớp.
  - `TestCreateDuplicateSlug`: `ErrConflict`.
  - `TestFeaturedLimit`: có sẵn greentech (featured) + 3 dự án featured published nữa là đủ 4; dự án featured published thứ 5 trả `ErrFeaturedLimit` và không có hàng nào được thêm; dự án draft hoặc published nhưng không featured vẫn tạo được.
  - `TestFeaturedLimitConcurrent`: 10 goroutine cùng tạo dự án featured published khi đã có 3, thì đúng 1 cái thành công (tổng thành 4).
  - `TestUpdateKeepsSlugAndMissingIsNotFound`, `TestDelete`.
- [ ] **Step 2: Viết test HTTP.**
  - `TestAdminProjectsCRUD`: tạo (201), sửa (200, `GET /v1/projects/<slug>` công khai thấy bản sửa), chuyển `draft` thì biến mất khỏi `/v1/projects` công khai, xóa (204).
  - `TestAdminProjectValidation` (bảng): slug `Bad Slug`, slug 50 ký tự, thiếu `title.vi`, `siteUrl` `javascript:alert(1)`, `logoUrl` `http://x`, 7 badges, `status` `archived` đều 400 đúng tên trường.
  - `TestAdminProjectWritesRecordedAsAdminAction`: sau một lần tạo, `ListEvents("admin_action")` có 1 dòng với `meta` chứa `project.create`.
  - `TestAdminProjectsRequireOrigin`: POST không có `Origin` đúng trả 403.
- [ ] **Step 3: Chạy test**, FAIL; cài đặt cho tới khi PASS (`go test -race ./...`).

### Task 6: Upload logo

**Files:**
- Create: `api/internal/storage/storage.go`, `api/internal/storage/storage_test.go`
- Create: `api/internal/httpapi/uploads.go`, `api/internal/httpapi/uploads_test.go`
- Modify: `server.go` (`Deps.Storage storage.Storage`), `main.go`, `Makefile`

**Interfaces:**
- Produces:
  - `storage.Storage interface{ Put(ctx context.Context, name string, data []byte) error; Open(name string) (io.ReadSeekCloser, error) }` và `storage.NewLocal(dir string) (*Local, error)` (tạo thư mục nếu thiếu; `Open` trả `os.ErrNotExist` nếu không có). `name` phải khớp `^[0-9a-f]{16}\.(png|webp|svg)$` hoặc `^[a-z0-9-]+\.(png|webp|svg)$`; tên khác (có `/`, `..`, rỗng) trả lỗi.
  - `POST /admin/v1/uploads` (multipart, trường `file`) trả 201 `{"url":"/uploads/<name>"}`; ghi `admin_action` `upload`.
  - `GET /uploads/{name}` công khai: `Content-Type` theo đuôi, `X-Content-Type-Options: nosniff`, `Cache-Control: public, max-age=31536000, immutable`; riêng `.svg` thêm `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'`. Tên sai định dạng hoặc không có file thì 404.
  - Lỗi upload: 413 `too_large` (trên 512 KB), 415 `unsupported_type`, 400 `unsafe_svg`, 400 `missing_file`.

- [ ] **Step 1: Viết test.**
  - `TestLocalRejectsBadNames`: `../x.png`, `a/b.png`, `.png`, `x.exe` đều lỗi, và không tạo file nào ngoài thư mục.
  - `TestUploadPNG`: PNG hợp lệ (8 byte chữ ký PNG + dữ liệu) trả 201, `url` khớp `^/uploads/[0-9a-f]{16}\.png$`; tải lại bằng `GET` cùng nội dung và header `nosniff`. Upload lần hai cùng nội dung trả cùng `url`.
  - `TestUploadRejects` (bảng): file 513 KB (413); nội dung văn bản có đuôi `.png` (415, vì kiểm tra theo nội dung chứ không theo đuôi); file `.exe` (415); không có trường `file` (400).
  - `TestUploadSVG` (bảng): SVG sạch được nhận (201, phục vụ kèm header CSP); bị từ chối 400 `unsafe_svg` với `<script>`, `<svg onload="x()">`, `href="javascript:..."`, `<foreignObject>`, `<!ENTITY`, viết hoa lẫn thường (`<SCRIPT>`).
  - `TestServeUploadTraversal`: `GET /uploads/..%2Fgo.mod` và `/uploads/%2e%2e/x` trả 404.
- [ ] **Step 2: Chạy test**, FAIL; cài đặt cho tới khi PASS (`go test -race ./...`). Nhận biết loại file bằng `http.DetectContentType` (PNG, WebP) và kiểm tra tiền tố `<svg`/`<?xml` cho SVG. Đọc tối đa 512 KB + 1 byte bằng `http.MaxBytesReader`.
- [ ] **Step 3:** Makefile: `dev-api` sao chép `web/public/logos/greentech.png` vào `api/data/uploads/greentech.png` nếu chưa có (để logo GreenTech đã seed hiện ra).

### Task 7: Nhập tin nhắn cũ, tài liệu, kiểm tra cuối

**Files:**
- Create: `api/internal/httpapi/contacts_import.go`, `api/internal/httpapi/contacts_import_test.go`
- Modify: `api/README.md`, `api/.env.example`, `Makefile`

**Interfaces:**
- Produces: `POST /admin/v1/contacts/import?source=fallback-import|formspree-import`. Body là mảng JSON (tối đa 500 phần tử, tối đa 1 MB) các object cùng trường với form liên hệ và thêm `createdAt` (RFC3339, tùy chọn) và `idempotencyKey` (tùy chọn; thiếu thì lấy hex của SHA-256 trên `email|message|createdAt`). Mỗi phần tử qua cùng bộ validate của `/v1/contact` (dùng chung hàm). Trả `{"imported":N,"skipped":M,"invalid":[{"index":i,"field":"..."}]}`. Hàng nhập vào có `notified=1` (không gửi mail).

- [ ] **Step 1: Viết test.**
  - `TestImportIdempotent`: nhập mảng 2 phần tử hai lần, lần hai `imported=0, skipped=2`; `/admin/v1/contacts` có 2 hàng với `source` đúng.
  - `TestImportReportsInvalid`: phần tử email hỏng cho `invalid:[{"index":1,"field":"email"}]` và phần tử hợp lệ vẫn được nhập.
  - `TestImportLimits`: 501 phần tử trả 413 hoặc 400 `too_many`; `source` lạ trả 400.
  - `TestImportDoesNotEmail`: mailer giả không nhận message nào.
- [ ] **Step 2: Chạy test**, FAIL; cài đặt cho tới khi PASS.
- [ ] **Step 3: Tài liệu.** Thêm vào `api/README.md` bảng endpoint admin, mô tả luồng SSE (ba loại tin, ví dụ khối `event: metrics`) và cách chạy với `AUTH_MODE=dev`.
- [ ] **Step 4: Kiểm tra cuối.**
  - `make test` xanh.
  - Chạy API thật, rồi: `curl localhost:8080/admin/v1/me` (200 dev); `curl -N localhost:8080/admin/v1/stream` thấy `event: metrics` mỗi 2 giây; trong cửa sổ khác `curl -X POST -H 'Content-Type: text/plain' -d '{"type":"page_view","path":"/"}' localhost:8080/v1/events` làm luồng thêm khối `event: event`.
  - `curl -X POST -H 'Origin: https://evil.example' localhost:8080/admin/v1/projects` trả 403.
  - Ghi RSS lúc đang có 1 client SSE vào `api/README.md` (so với 14,8 MB trước đó).
