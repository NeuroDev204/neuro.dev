# Neuro API — Kế hoạch 2b: dữ liệu cho trang Truy cập, Khách hàng, Dự án (Go)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Go lưu và trả đủ dữ liệu cho ba trang mới của admin (phiên truy cập, khách hàng, thống kê từng dự án) và các số mới của dashboard (hôm qua, 7 ngày, đang xem ngay, dung lượng DB, client SSE, tin nhắn theo nguồn).

**Architecture:** Bảng `sessions` có một dòng cho mỗi phiên trình duyệt (khóa `sid` do beacon tạo), được upsert ở mỗi event; IP và User-Agent chỉ nằm ở đây và bị đặt NULL sau 30 ngày. Bảng `customers` gộp tin nhắn theo email viết thường. Vị trí lấy từ header Cloudflare; thiết bị từ User-Agent bằng parser viết tay. Số realtime gom vào một kiểu `httpapi.Live` dùng chung cho SSE `metrics` và `/admin/v1/overview`.

**Tech Stack:** Go 1.26, thư viện chuẩn + `modernc.org/sqlite` đã có.

**Spec:** `docs/superpowers/specs/2026-12-14-go-backend-admin-design.md` (§18, §19). Kế hoạch trước: 1 và 2a (đã xong, code ở `api/`).

## Global Constraints

- Không commit, không push cho tới khi chủ site yêu cầu. Làm trên nhánh `feat/go-backend`.
- Không thêm dependency Go. JSON dùng key camelCase. Route admin mới đăng ký qua hàm `admin(...)` trong `server.go` (đã có `requireAdmin` + kiểm tra `Origin` cho request ghi).
- IP và User-Agent thô chỉ được lưu ở `sessions.ip` và `sessions.ua`. Một job chạy mỗi 24 giờ đặt cả hai thành NULL khi `last_seen` cũ hơn **30 ngày**. Bảng `events` không bao giờ chứa IP. Sửa doc comment của package `privacy` cho đúng sự thật mới.
- Nguồn truy cập lưu **tên miền viết thường** (không path, không query), tối đa 253 ký tự; rỗng khi là chính site (`Config.AllowedOrigin`) hoặc không hợp lệ.
- Tin SSE không bao giờ chứa IP, User-Agent, `sid`, email, visitor hash.
- Header vị trí được tin giống `CF-Connecting-IP` (Go chỉ nghe loopback sau Tunnel): `CF-IPCountry`, `cf-ipcity`, `cf-region`, `cf-iplatitude`, `cf-iplongitude`, `cf-timezone`. Chuẩn hóa: country khớp `^[A-Z]{2}$` và khác `XX`, `T1`, ngược lại rỗng; city, region là UTF-8 hợp lệ, không ký tự điều khiển, tối đa 80 rune, ngược lại rỗng; lat trong [-90, 90], lon trong [-180, 180], ngược lại NULL; timezone phải `time.LoadLocation` được, ngược lại rỗng.
- Trạng thái khách hàng: `new`, `contacted`, `talking`, `won`, `closed`.
- Ngày tính theo `Config.TZ`. Test hiện có vẫn xanh; API công khai chỉ được thêm trường, không đổi trường cũ.
- Cập nhật `api/README.md` (bảng endpoint + mục "Dữ liệu cá nhân": lưu gì, bao lâu).

## Review Focus

1. Hai event đầu tiên của cùng một `sid` mới đến cùng lúc (beacon gửi `page_view` và `contact_click` sát nhau): đúng một dòng `sessions`, không lỗi UNIQUE. Test ở Task 3.
2. Trường beacon độc hại (`sid` không phải UUID, `screen` "9999999x1", `lang` có `<script>`, `ref` `javascript:`, UA 4 KB, country `T1`): bị từ chối hoặc chuẩn hóa, không bao giờ lưu thô vượt giới hạn. Test ở Task 3.
3. Quyền riêng tư: IP và UA thành NULL sau 30 ngày (không sớm hơn); xóa phiên xóa luôn event của phiên; beacon từ IP bị chặn không lưu và không phát gì. Test ở Task 3 và Task 4.
4. Gộp khách: `An@X.io` và `an@x.io` là một khách; tin nhập (import) cũng được nối; khách `closed` nhắn mới qua form về `new`, `won` giữ nguyên, tin import không đổi trạng thái. Test ở Task 3.
5. Migration chạy trên DB đã có dữ liệu thật (tin nhắn từ hai email, event): giữ đủ mọi dòng và tạo khách hàng đúng. Test ở Task 1.

---

### Task 1: Migration 0003 và tách bước migrate

**Files:**
- Create: `api/internal/store/migrations/0003_sessions_customers.sql`
- Modify: `api/internal/store/store.go`, `api/internal/store/store_test.go`

**Interfaces:**
- Produces:
  - `openRaw(path string) (*Store, error)` (mở, chưa migrate) và `(*Store).migrateUpTo(last string) error` (áp các file có tên ≤ `last`; `""` là tất cả). `Open` = `openRaw` + `migrateUpTo("")`. `Store` giữ thêm `path string` (Task 6 cần).
  - Bảng `sessions`: `sid TEXT PRIMARY KEY`, `first_seen TEXT NOT NULL`, `last_seen TEXT NOT NULL`, `ip TEXT`, `ua TEXT` (cả hai NULL được), `country, region, city, tz, os, browser, referrer, landing, screen, lang TEXT NOT NULL DEFAULT ''`, `lat REAL`, `lon REAL`, `device TEXT NOT NULL DEFAULT '' CHECK (device IN ('','mobile','tablet','desktop','bot'))`, `bot INTEGER NOT NULL DEFAULT 0`, `page_views INTEGER NOT NULL DEFAULT 0`; index `sessions_last_seen(last_seen)`.
  - Bảng `events` dựng lại (SQLite không sửa được CHECK): cột cũ + `sid TEXT NOT NULL DEFAULT ''`; CHECK type thêm `project_click`; giữ index `events_type_created`, thêm `events_sid_created(sid, created_at)`. Giữ nguyên `id` của mọi dòng.
  - Bảng `customers`: `id INTEGER PRIMARY KEY AUTOINCREMENT`, `email TEXT NOT NULL UNIQUE` (đã viết thường), `name TEXT NOT NULL`, `status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','talking','won','closed'))`, `notes TEXT NOT NULL DEFAULT ''`, `created_at, updated_at TEXT NOT NULL`.
  - `contacts` thêm `customer_id INTEGER REFERENCES customers(id)` và `sid TEXT NOT NULL DEFAULT ''`. Backfill: mỗi email viết thường (sau trim) một khách; `name` lấy từ tin **mới nhất**, `created_at` = tin cũ nhất, `updated_at` = tin mới nhất; mọi contact có `customer_id`.
  - Bảng `blocked_ips`: `ip TEXT PRIMARY KEY`, `created_at TEXT NOT NULL`, `by TEXT NOT NULL`.

- [ ] **Step 1: Viết test** `TestMigration0003KeepsDataAndBackfillsCustomers`: `openRaw` file tạm, `migrateUpTo("0002_seed_greentech.sql")`, chèn bằng SQL thô 3 contact (`an@x.io` tên "An cũ" ngày 2026-12-01; `AN@x.io ` tên "An mới" ngày 2026-12-10; `binh@x.io`) và 2 event `page_view`; rồi `migrateUpTo("")`. Kiểm: 3 contact, 2 event (`sid` rỗng, `id` giữ nguyên), 2 khách; khách `an@x.io` có tên "An mới", `created_at` 2026-12-01, `updated_at` 2026-12-10; không contact nào `customer_id IS NULL`; chèn event `project_click` được, `bogus` lỗi. Thêm `TestOpenTwiceIsIdempotent` nếu chưa có.
- [ ] **Step 2: Chạy** `cd api && go test ./internal/store/ -run 'Migration0003|OpenTwice'`. Expected: FAIL (`openRaw`/`migrateUpTo` chưa có).
- [ ] **Step 3: Viết migration và tách `openRaw`/`migrateUpTo`.** Dựng lại `events` theo cách chuẩn: tạo `events_new`, `INSERT ... SELECT`, `DROP`, `ALTER TABLE ... RENAME`, tạo lại index.
- [ ] **Step 4: Chạy** `cd api && go test -race ./...`. Expected: PASS toàn bộ.

### Task 2: Phân tích User-Agent

**Files:**
- Create: `api/internal/useragent/useragent.go`, `api/internal/useragent/useragent_test.go`

**Interfaces:**
- Produces: `type Info struct{ Device, OS, Browser string; Bot bool }` và `func Parse(ua string) Info`. `Device` là `mobile|tablet|desktop|bot` hoặc rỗng khi UA rỗng. Chỉ đọc 512 byte đầu. Mỗi trường tối đa 40 byte. Thứ tự nhận trình duyệt: `Edg/` → `OPR/` → `SamsungBrowser/` → `CriOS/` (Chrome) → `FxiOS/` (Firefox) → `Firefox/` → `Chrome/` → `Version/…Safari`. Chỉ lấy số phiên bản chính (trừ iOS, iPadOS, Android giữ `18.1`, `17.7`). Bot khi chứa (không phân biệt hoa thường) `bot`, `crawler`, `spider`, `slurp`, `curl/`, `wget/`, `python-requests`, `go-http-client`, `headlesschrome`, `lighthouse`; khi đó `Device="bot"`, `Browser` là tên kiểu `Googlebot` hoặc token đầu (`curl`).

- [ ] **Step 1: Viết test bảng** `TestParse`:

| UA (rút gọn, test dùng chuỗi đầy đủ thật) | Device | OS | Browser | Bot |
|---|---|---|---|---|
| iPhone, `iPhone OS 18_1`, `Version/18.1 Mobile Safari` | mobile | iOS 18.1 | Safari 18 | false |
| iPhone, `CriOS/131.0.6778.73` | mobile | iOS 18.1 | Chrome 131 | false |
| iPad, `CPU OS 17_7`, `Version/17.7` | tablet | iPadOS 17.7 | Safari 17 | false |
| `Linux; Android 10; K`, `Chrome/131.0.0.0 Mobile Safari` | mobile | Android 10 | Chrome 131 | false |
| `Linux; Android 14; SM-X710`, `Chrome/131` (không có Mobile) | tablet | Android 14 | Chrome 131 | false |
| `SamsungBrowser/26.0 Chrome/122` Mobile | mobile | Android 14 | Samsung Internet 26 | false |
| `Windows NT 10.0; Win64; x64`, `Chrome/131` | desktop | Windows | Chrome 131 | false |
| như trên + `Edg/131.0.0.0` | desktop | Windows | Edge 131 | false |
| `Macintosh; Intel Mac OS X 10_15_7`, `Version/18.1 Safari` | desktop | macOS | Safari 18 | false |
| `X11; Ubuntu; Linux x86_64; rv:133.0`, `Firefox/133.0` | desktop | Linux | Firefox 133 | false |
| `Chrome/130 … OPR/115.0.0.0` (Windows) | desktop | Windows | Opera 115 | false |
| `compatible; Googlebot/2.1; +http://www.google.com/bot.html` | bot | "" | Googlebot | true |
| `curl/8.5.0` | bot | "" | curl | true |
| `""` | "" | "" | "" | false |

  Thêm `TestParseHugeInput`: 5 KB rác không panic, mọi trường ≤ 40 byte.
- [ ] **Step 2: Chạy** `cd api && go test ./internal/useragent/`. Expected: FAIL (package chưa có).
- [ ] **Step 3: Viết `Parse`** bằng `strings` và vài regexp biên dịch sẵn.
- [ ] **Step 4: Chạy lại.** Expected: PASS.

### Task 3: Beacon và form liên hệ ghi phiên, nối khách hàng

**Files:**
- Create: `api/internal/store/sessions.go`, `api/internal/store/customers.go`, `api/internal/httpapi/geo.go`, `api/internal/httpapi/beacon_test.go`, `api/internal/store/customers_test.go`
- Modify: `api/internal/store/events.go` (`Event.SID`), `api/internal/store/contacts.go` (`Contact.SID`, `Contact.CustomerID`), `api/internal/httpapi/events.go`, `api/internal/httpapi/contact.go`, `api/internal/privacy/hash.go` (doc comment)

**Interfaces:**
- Consumes: bảng của Task 1; `useragent.Parse` (Task 2); `uuidRe` trong `contact.go`; `slugRe` trong `projects_admin.go`.
- Produces:
  - `store.SessionHit{SID string; At time.Time; IP, UA, Country, Region, City, TZ, Device, OS, Browser, Referrer, Landing, Screen, Lang string; Lat, Lon *float64; Bot, PageView bool}` và `(*Store).TouchSession(ctx, h SessionHit) error`: lần đầu chèn đủ trường; các lần sau chỉ cập nhật `last_seen = max(last_seen, At)` và `page_views += 1` khi `PageView`; không bao giờ ghi đè trường lần đầu. Một câu `INSERT ... ON CONFLICT(sid) DO UPDATE`.
  - `(*Store).IsBlocked(ctx, ip string) (bool, error)`.
  - `store.Event` thêm `SID string`; `InsertEvent` ghi cột `sid`.
  - `func geoFrom(r *http.Request) geo` (`geo{Country, Region, City, TZ string; Lat, Lon *float64}`) theo luật chuẩn hóa ở Global Constraints.
  - Body beacon: `{"type","path","sid","ref","screen","lang","slug","target"}`. `type` là `page_view|contact_click|project_click`. `project_click` bắt buộc `slug` khớp `slugRe` và `target` là `site|source`, lưu `Meta {"slug","target"}`. `sid` rỗng hoặc UUID, sai thì 400 `invalid_event`. `screen` sai `^\d{2,5}x\d{2,5}$` thì bỏ (rỗng). `lang` sai `^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$` thì bỏ. `ref` → host viết thường nếu scheme `http/https`, rỗng nếu trùng host của `AllowedOrigin`. `maxEventBody` giữ 2 KB. IP bị chặn: trả 204, không lưu, không phát. Có `sid` thì gọi `TouchSession` với UA cắt còn 512 byte, `Landing` = `path` của event.
  - `contactReq` thêm `SID string json:"sid"` (rỗng hoặc UUID, sai thì 400 `sid`). `(*Store).InsertContact`, trong **một transaction**: upsert khách theo `lower(trim(email))` (cập nhật `name`, `updated_at`; nếu `Source == "direct"` và status là `closed` thì về `new`), rồi chèn contact có `customer_id` và `sid`. Trùng `idempotency_key` thì không đụng tới khách. `importContacts` tự được nối vì dùng chung hàm này.

- [ ] **Step 1: Viết test.**
  - `TestBeaconCreatesSession`: POST `/v1/events` có `sid`, header `CF-Connecting-IP: 203.0.113.9`, `CF-IPCountry: VN`, `cf-ipcity: Hồ Chí Minh`, `cf-iplatitude: 10.82`, `cf-iplongitude: 106.63`, `cf-timezone: Asia/Ho_Chi_Minh`, UA iPhone, `ref` `https://www.google.com/search?q=x`, `screen` `390x844`, `lang` `vi-VN`. Dòng phiên: ip, VN, thành phố, mobile, iOS 18.1, Safari 18, referrer `www.google.com`, landing `/`, page_views 1. Event thứ hai (`/projects`, 1 phút sau): page_views 2, last_seen mới, landing vẫn `/`.
  - `TestBeaconConcurrentSameSid`: 20 goroutine cùng một `sid` mới → 20 event, 1 phiên, page_views 20, không lỗi (chạy với `-race`).
  - `TestBeaconHostileFields` (bảng): `sid` "abc" → 400; `project_click` thiếu slug → 400; `ref` `javascript:alert(1)` → referrer rỗng; `ref` `https://neuro.io.vn/x` → rỗng; `screen` `9999999x1` → rỗng; `lang` `<script>` → rỗng; UA 4 KB → `length(ua) <= 512`; `CF-IPCountry: T1` → country rỗng; `cf-iplatitude: 999` → lat NULL.
  - `TestBlockedIPDropsBeacon`: IP trong `blocked_ips` → 204, 0 event, 0 phiên, hub không nhận tin nào trong 100 ms.
  - `TestEventsNeverStoreIP`: sau beacon, mọi cột của `events` không chứa `203.0.113.9`.
  - `TestContactLinksCustomer` (store hoặc HTTP): `An@X.io` rồi `an@x.io` → 1 khách, 2 contact cùng `customer_id`, tên theo tin sau, `sid` lưu đúng. Khách `closed` + tin `direct` → `new`; khách `won` + tin `direct` → vẫn `won`; khách `closed` + tin `formspree-import` → vẫn `closed`. POST `/v1/contact` có `sid` "abc" → 400 `sid`.
- [ ] **Step 2: Chạy** `cd api && go test ./internal/... -run 'Beacon|Blocked|NeverStoreIP|LinksCustomer'`. Expected: FAIL (biên dịch hoặc assert).
- [ ] **Step 3: Viết code** theo Interfaces.
- [ ] **Step 4: Chạy** `cd api && go vet ./... && go test -race ./...`. Expected: PASS toàn bộ (kể cả test cũ của `/v1/events` và `/v1/contact`).

### Task 4: API phiên truy cập, chặn IP, tự xóa IP

**Files:**
- Modify: `api/internal/store/sessions.go`
- Create: `api/internal/store/sessions_test.go`, `api/internal/httpapi/sessions.go`, `api/internal/httpapi/sessions_test.go`
- Modify: `api/internal/httpapi/server.go` (route), `api/cmd/neuro-api/main.go` (job 24 giờ)

**Interfaces:**
- Consumes: `TouchSession`, `IsBlocked` (Task 3); `badParam`, `intParam`, `csvSafe`, `record` (2a).
- Produces:
  - `store.Session` (JSON: `sid, firstSeen, lastSeen, ip, ua, country, region, city, tz, lat, lon, device, os, browser, referrer, landing, screen, lang, bot, pageViews, durationSeconds`; `ip`/`ua` là `""` khi đã xóa; `lat`/`lon` là `null` khi không có).
  - `store.SessionFilter{Kind string; Before time.Time; Limit int}`, `Kind` là `all|vn|world|mobile|bot` (`world` = có country và khác VN). `(*Store).ListSessions(ctx, f) ([]Session, error)` sắp `last_seen DESC, sid DESC`.
  - `store.PageHit{Path string; At time.Time; Seconds *int}` (`Seconds` = tới `page_view` kế tiếp, `nil` cho trang cuối). `(*Store).GetSession(ctx, sid) (Session, []PageHit, *int64, error)` (con trỏ cuối là `customer_id` của contact có cùng `sid`, nếu có).
  - `(*Store).DeleteSession(ctx, sid) error`: một transaction xóa phiên và mọi event có `sid` đó, đặt `contacts.sid=''` (giữ tin nhắn); không có thì `ErrNotFound`.
  - `store.Tally{Label string; Count int}`, `store.SessionSummary{Total, Humans int; Countries, Devices, Browsers, Referrers []Tally}` (top 5, sắp `Count` giảm rồi `Label`; nhãn quốc gia là `"Thành phố, CC"` hoặc `"CC"`; nguồn rỗng giữ nhãn `""`). `(*Store).SummarizeSessions(ctx, since) (SessionSummary, error)`.
  - `(*Store).ForgetIPs(ctx, before) (int64, error)`, `(*Store).PruneSessions(ctx, before) (int64, error)`.
  - `(*Store).BlockIP(ctx, ip, by string, now) error` (trùng thì không lỗi), `UnblockIP(ctx, ip) error` (`ErrNotFound`), `ListBlocked(ctx) ([]Blocked, error)` với `Blocked{IP, By string; CreatedAt time.Time}`.
  - HTTP:
    - `GET /admin/v1/sessions?filter=&limit=&before=` → `{"items":[Session], "next":"<lastSeen RFC3339 của dòng cuối>" | ""}`; `limit` 1–200 (mặc định 50); tham số sai → 400 `bad_param`.
    - `GET /admin/v1/sessions/summary?hours=24` (1–720) → `SessionSummary`.
    - `GET /admin/v1/sessions/{sid}` → `{"session", "pages", "customerId"}`; 404 `not_found`.
    - `DELETE /admin/v1/sessions/{sid}` → 204; `admin_action` `{"action":"session.delete","sid":"<8 ký tự đầu>","by"}`.
    - `GET /admin/v1/sessions/export.csv`: 30 ngày gần nhất, tối đa 5000 dòng, cột `lastSeen,ip,country,city,device,os,browser,referrer,landing,pageViews,durationSeconds`, mọi ô qua `csvSafe`.
    - `GET /admin/v1/blocked-ips`; `POST /admin/v1/blocked-ips` body `{"ip"}` (`net.ParseIP` hợp lệ, sai → 400 `ip`) → 201; `DELETE /admin/v1/blocked-ips/{ip}` → 204 hoặc 404. Ghi `admin_action` `ip.block`/`ip.unblock`.
  - `main.go`: job 24 giờ có sẵn gọi thêm `ForgetIPs(now-30 ngày)` và `PruneSessions(now-180 ngày)`, log số dòng.

- [ ] **Step 1: Viết test.** `TestListSessionsFiltersAndPages` (5 phiên: 2 VN, 1 SG, 1 bot, 1 mobile; mỗi `Kind` đúng số; `limit=2` + `before` đi hết không trùng, không sót). `TestGetSessionPageSeconds` (3 page_view lúc 0s, 40s, 100s → 40, 60, nil; `customerId` đúng khi có contact cùng `sid`). `TestDeleteSessionRemovesEvents`. `TestForgetIPsAfter30Days` (phiên 29 ngày giữ IP, 31 ngày mất cả IP và UA, thành phố còn). `TestSessionsCSVFormulaSafe` (thành phố `=cmd|' /C calc'!A0` ra `'=…`). `TestBlockedIPsCRUD` (POST `not-an-ip` → 400; POST không có Origin → 403; block rồi beacon bị bỏ; unblock rồi beacon được lưu). `TestSummaryTop5`.
- [ ] **Step 2: Chạy** `cd api && go test ./internal/... -run 'Session|ForgetIPs|Blocked|Summary'`. Expected: FAIL.
- [ ] **Step 3: Viết code.** Route literal (`summary`, `export.csv`) đặt cạnh `{sid}`; ServeMux của Go 1.22 ưu tiên đường dẫn cụ thể hơn.
- [ ] **Step 4: Chạy** `cd api && go vet ./... && go test -race ./...`. Expected: PASS.

### Task 5: API khách hàng

**Files:**
- Modify: `api/internal/store/customers.go`, `api/internal/store/customers_test.go`
- Create: `api/internal/httpapi/customers.go`, `api/internal/httpapi/customers_test.go`
- Modify: `api/internal/httpapi/server.go`

**Interfaces:**
- Consumes: bảng `customers`, `InsertContact` đã nối khách (Task 3), `contactJSON` (2a).
- Produces:
  - `store.Customer{ID int64; Email, Name, Status, Notes string; CreatedAt, UpdatedAt time.Time; Messages int; LastAt time.Time; LastProjectType, LastBudget, LastSource string}` (JSON camelCase).
  - `(*Store).ListCustomers(ctx, status string) ([]Customer, error)` (`""` = tất cả; sắp `updated_at DESC`; tối đa 500).
  - `(*Store).GetCustomer(ctx, id) (Customer, []Contact, error)` (tin mới nhất trước).
  - `(*Store).UpdateCustomer(ctx, id int64, status, notes *string, now time.Time) (Customer, string /*status cũ*/, error)`.
  - `store.TimelineItem{At time.Time; Kind, Text string}` với `Kind` là `message|notified|status`. `(*Store).CustomerTimeline(ctx, id) ([]TimelineItem, error)`: mỗi tin là `message` ("Gửi tin nhắn: <projectType>"), tin đã gửi mail thêm `notified`, mỗi `admin_action` có `json_extract(meta,'$.customer') = id` là `status` ("<cũ> → <mới>"). Sắp theo thời gian tăng.
  - HTTP:
    - `GET /admin/v1/customers?status=` → `{"items":[Customer]}`; status sai → 400 `bad_param`.
    - `GET /admin/v1/customers/{id}` → `{"customer", "messages":[contactJSON], "timeline":[TimelineItem]}`; 404.
    - `PATCH /admin/v1/customers/{id}`: JSON chặt (`DisallowUnknownFields`, ≤ 16 KB) `{"status"?: string, "notes"?: string}`; `notes` ≤ 5000 rune (sai → 400 `notes`); status sai → 400 `status`. Đổi status thì ghi `admin_action` `{"action":"customer.status","customer":<id số>,"from","to","by"}`; sửa notes không ghi event (giao diện tự lưu khi gõ). Trả `Customer` mới.
  - `contactJSON` thêm `customerId` và `sid`.

- [ ] **Step 1: Viết test.** `TestListCustomersByStatus`, `TestCustomerDetailMessagesNewestFirst`, `TestPatchStatusAddsTimeline` (đổi `new` → `talking`: timeline có `status` "new → talking"), `TestPatchNotesNoEvent`, `TestPatchValidation` (status `lost` → 400 `status`; notes 5001 rune → 400 `notes`; trường lạ → 400 `invalid_json`; id không có → 404; thiếu Origin → 403).
- [ ] **Step 2: Chạy** `cd api && go test ./internal/... -run Customer`. Expected: FAIL.
- [ ] **Step 3: Viết code.**
- [ ] **Step 4: Chạy** `cd api && go vet ./... && go test -race ./...`. Expected: PASS.

### Task 6: Số mới của dashboard, thống kê dự án, tài liệu, chạy thử thật

**Files:**
- Create: `api/internal/httpapi/live.go`, `api/internal/httpapi/live_test.go`, `api/internal/httpapi/project_stats.go`, `api/internal/httpapi/project_stats_test.go`
- Modify: `api/internal/store/events.go` (`CountsBetween`, `OnlineNow`), `api/internal/store/store.go` (`SizeBytes`), `api/internal/store/reports.go` (thống kê dự án, nguồn tin nhắn), `api/internal/httpapi/overview.go`, `api/internal/httpapi/server.go`, `api/cmd/neuro-api/main.go`, `api/README.md`

**Interfaces:**
- Consumes: `metrics.Snapshot` (2a), `realtime.Hub.Clients()`, bảng `sessions`.
- Produces:
  - `type Live struct{ metrics.Snapshot; OnlineNow int json:"onlineNow"; SSEClients int json:"sseClients"; DBBytes int64 json:"dbBytes" }` (Snapshot nhúng nên JSON phẳng) và `func LiveSnapshot(ctx context.Context, d Deps, now time.Time) Live` (lỗi DB thì log và để 0).
  - `(*Store).OnlineNow(ctx, since) (int, error)`: số phiên `bot=0` có `last_seen >= since`; gọi với `now - 5 phút`.
  - `(*Store).SizeBytes() int64`: kích thước file DB + file `-wal` (file thiếu tính 0).
  - `(*Store).CountsBetween(ctx, from, to) (TodayCounts, error)`; `CountsSince` gọi lại hàm này.
  - `(*Store).ContactSources(ctx) (map[string]int, error)`: luôn có đủ 3 khóa `direct`, `fallback-import`, `formspree-import`.
  - `/admin/v1/overview` trả thêm `yesterday`, `last7Days` (cùng dạng `today`; 7 ngày gồm hôm nay), `contactSources`; trường `system` đổi thành `Live` (chỉ thêm trường).
  - `GET /admin/v1/projects/stats?days=7` (1–90) → `{"<slug>": {"views":[n…], "clicks": n}}`: mọi dự án (cả nháp), `views` theo ngày cũ → mới, đủ `days` phần tử, đếm `page_view` có path đúng `/projects/<slug>` (bỏ `?query`); `clicks` đếm `project_click` có `json_extract(meta,'$.slug') = slug` trong khoảng đó.
  - `main.go`: tick 2 giây phát `hub.Publish("metrics", httpapi.LiveSnapshot(ctx, deps, now))`.

- [ ] **Step 1: Viết test.** `TestOverviewYesterdayInTZ` (Now ghim 2026-12-14 12:00 UTC = 19:00 ICT; page_view lúc 23:30 ICT ngày 13 vào `yesterday`, lúc 00:30 ICT ngày 14 vào `today`; `last7Days` gồm cả hai). `TestOnlineNow` (phiên 4 phút trước tính, 6 phút trước không, bot không). `TestOverviewHasLiveAndSources` (JSON có `system.onlineNow`, `system.sseClients`, `system.dbBytes > 0`, `contactSources` đủ 3 khóa). `TestProjectStatsZeroFilled` (greentech 3 view hôm nay + 1 hôm qua, 2 click → `views` dài 7 kết thúc bằng `[…,1,3]`, `clicks` 2; dự án nháp có mặt toàn 0; `days=0` → 400). `TestStreamMetricsHasLiveFields` (tin `metrics` có `onlineNow` và `sseClients`).
- [ ] **Step 2: Chạy** `cd api && go test ./internal/... -run 'Overview|OnlineNow|ProjectStats|LiveFields'`. Expected: FAIL.
- [ ] **Step 3: Viết code**, cập nhật `api/README.md`: bảng endpoint (sessions, blocked-ips, customers, projects/stats), các trường mới của beacon và `/v1/contact`, mục "Dữ liệu cá nhân" (IP và UA chỉ trong `sessions`, xóa sau 30 ngày; phiên dọn sau 180 ngày; nguồn chỉ lưu tên miền; header vị trí Cloudflare cần bật Managed Transform "Add visitor location headers").
- [ ] **Step 4: Chạy** `cd api && gofmt -l . && go vet ./... && go test -race -count=1 ./...`. Expected: `gofmt` không in gì, mọi package PASS.
- [ ] **Step 5: Chạy thử binary thật** (DB tạm, `NEURO_AUTH_MODE=dev`): gửi beacon có `sid` + header `CF-*` như Task 3, POST `/v1/contact` cùng `sid`. Expected: `/admin/v1/sessions` có phiên với thành phố; `/admin/v1/sessions/{sid}` có `customerId`; `/admin/v1/customers` có 1 khách `new`; `/admin/v1/overview` có `system.onlineNow = 1`; `curl -N /admin/v1/stream` có `onlineNow` trong `metrics`. Dọn DB tạm.
