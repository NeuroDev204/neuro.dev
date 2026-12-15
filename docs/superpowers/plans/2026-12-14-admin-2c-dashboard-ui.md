# Neuro Admin — Kế hoạch 2c: app `admin/` (Next + Tailwind) theo bản mẫu đã duyệt

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng app admin thật tại `admin/`: dashboard realtime và ba trang Dự án, Truy cập, Khách hàng, giống bản mẫu chủ site đã duyệt, đọc dữ liệu thật từ Go API qua SSE và JSON.

**Architecture:** App Next xuất tĩnh, chỉ chạy phía trình duyệt. Mọi request đi tới `/api/*` cùng origin (local: Next dev rewrite sang `http://127.0.0.1:8080/admin/v1/*`). Một `StreamProvider` ở layout giữ đúng một `EventSource` cho toàn app. Biểu đồ là SVG viết tay; chuyển động theo khung hình cập nhật thuộc tính SVG qua ref, không qua state React.

**Tech Stack:** Next 16.0.8, React 19.2.1, Tailwind 4, TypeScript strict (cùng phiên bản với `web/`). Dev: `vitest` (logic thuần), `@playwright/test` + Chromium (kiểm thử trình duyệt và chụp màn hình).

**Spec:** `docs/superpowers/specs/2026-12-14-go-backend-admin-design.md` §18, §19. **Thiết kế hình ảnh:** `docs/superpowers/specs/assets/2026-12-14-admin-mock.html` (mở thẳng bằng trình duyệt). Cần kế hoạch 2b đã xong (API Go).

## Global Constraints

- Không commit, không push cho tới khi chủ site yêu cầu.
- Bản mẫu là chuẩn: bố cục 12 cột và `grid-template-areas` của dashboard, kích thước chữ, màu, khoảng cách, chữ tiếng Việt. Token màu: nền `#09112a` + lưới 48px nét `#fff` độ mờ .07; `--p #6cb4ff`, `--p2 #a6d3ff`, `--t #7be0c3`, `--w #f2c572`, `--e #ff8f8f`, `--v #a9b4ff`, sky `#7dd3fc`, chữ `#e6eefc`, chữ phụ `rgba(214,226,248,.55)`.
- **Không gradient ở bất kỳ đâu**: `grep -rniE "gradient" admin/app admin/components admin/lib` phải ra 0 dòng.
- Trải hết chiều ngang (không `max-width` cho vùng nội dung). Dưới 1100px chuyển 1–2 cột, ẩn thanh icon.
- Kính: ba mức `off | light | full` (hiện "Tắt / Nhẹ / Đầy đủ"), mặc định `light` = chỉ `header`, thanh icon và 6 thẻ số; lưu `localStorage["neuro.glass"]`. Khúc xạ chỉ bật trên Chromium (Chrome, Edge); nơi khác dùng kính mờ `blur(22px) saturate(190%)`.
- Hiệu năng: chuyển động từng khung hình dùng `requestAnimationFrame` + `setAttribute` trên ref; biểu đồ request ≤ 30 khung/giây; không `background-attachment: fixed`; không đổi `transform` của thẻ kính khi hover; tối đa một lần cập nhật state cho mỗi tin SSE.
- Không thư viện biểu đồ, không `motion`, không bộ UI. Dependency mới chỉ: `vitest`, `@playwright/test` (dev).
- Xuất tĩnh: `output: "export"` chỉ khi build production; khi dev dùng `rewrites`: `/api/:path*` → `http://127.0.0.1:8080/admin/v1/:path*`, `/uploads/:path*` → `http://127.0.0.1:8080/uploads/:path*`. Dev chạy cổng 3001.
- Không route động: chi tiết dùng query (`/projects/edit?slug=`, `/visits/detail?sid=`, `/customers/detail?id=`), đọc bằng `useSearchParams` trong `<Suspense>`.
- Bảo mật: cấm `dangerouslySetInnerHTML`; dữ liệu API hiển thị dạng text; link ra ngoài chỉ khi scheme `http(s)`, có `rel="noopener noreferrer"`.
- `prefers-reduced-motion`: tắt animation CSS, số hiện ngay không đếm.
- Mọi request ghi gửi kèm `Content-Type: application/json` (trừ upload); trình duyệt tự gửi `Origin`.

## Review Focus

1. Mất kết nối SSE (Go tắt hoặc mạng rớt): hiện "Mất kết nối, đang nối lại…", tự hồi phục, không nhân đôi `EventSource` hay listener (kể cả React StrictMode chạy effect hai lần). Test ở Task 3 (reducer) và Task 8 (trình duyệt, kiểm `system.sseClients == 1`).
2. Phiên đăng nhập hết hạn (API trả 401/403): thông báo rõ kèm nút tải lại, không trang trắng, không xoay mãi. Test ở Task 8.
3. Dữ liệu độc hiển thị: tên dự án `<img src=x onerror=alert(1)>`, User-Agent có HTML → hiện đúng chữ, không chạy. Test ở Task 8 (không có `dialog`).
4. Lỗi từ API (`featured_limit`, `slug_taken`, lỗi trường 400, upload `too_large`/`unsupported_type`/`unsafe_svg`) hiện thành thông báo tiếng Việt cạnh đúng trường; form giữ nguyên chữ đã gõ. Test ở Task 5 (vitest) và Task 8.
5. Danh sách rỗng và danh sách dài: 0 phiên/khách/dự án hiện trạng thái rỗng gọn; hơn 50 phiên có "Tải thêm" theo `next`. Test ở Task 6 và Task 8.

---

### Task 1: Dựng khung `admin/`, proxy dev, Makefile, CI

**Files:**
- Create: `admin/package.json`, `admin/next.config.ts`, `admin/tsconfig.json`, `admin/postcss.config.mjs`, `admin/eslint.config.mjs`, `admin/vitest.config.ts`, `admin/app/layout.tsx`, `admin/app/page.tsx` (tạm), `admin/app/globals.css` (tạm), `.github/workflows/admin.yml` (lint, typecheck, test, build; không chạy e2e)
- Modify: `.gitignore` (`admin/.next/ admin/out/ admin/node_modules/ admin/test-results/ admin/playwright-report/ admin/e2e/screens/`), `Makefile` (`dev-admin`; `dev` chạy 3 tiến trình; `test` gọi thêm `cd admin && npm run lint && npm run typecheck && npm test`)

**Interfaces:**
- Produces: script npm `dev` (`next dev -p 3001`), `build`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `e2e` (`playwright test`).

- [ ] **Step 1:** Tạo các file trên; `cd admin && npm install`.
- [ ] **Step 2: Chạy** `cd admin && npm run build && ls out/index.html`. Expected: build xong, có `out/index.html`.
- [ ] **Step 3: Kiểm proxy và SSE qua proxy** (chạy `make dev-api` và `make dev-admin`): `curl -s localhost:3001/api/me` → `{"email":"dev@localhost"}`; `curl -sN --max-time 5 localhost:3001/api/stream | grep -c "event: metrics"` → ≥ 2 (chứng minh proxy không đệm SSE). Nếu ra 0: ghi ruling vào ledger, cho Go ở chế độ `dev` trả CORS cho `Config.AdminOrigin` riêng trên `GET /admin/v1/stream` (kèm test Go), và `EventSource` khi dev nối thẳng `http://localhost:8080/admin/v1/stream` với `withCredentials: false`.
- [ ] **Step 4:** `cd admin && npm run lint && npm run typecheck`. Expected: không lỗi.

### Task 2: Token giao diện, kính lỏng, hàm biểu đồ, thành phần cơ bản

**Files:**
- Modify: `admin/app/globals.css` (chuyển token và lớp từ bản mẫu: `.card`, `.kc`, `.chip`, `.pill`, `.btn`, `.inp`, `.seg`, `.tbl`, `.tl`, `.kv`, `.sw`, `.star`, keyframes `pl, pop, fu, rp, gr, in, fl2, ti, to`)
- Create: `admin/lib/liquidGlass.ts`, `admin/lib/liquidGlass.test.ts`, `admin/lib/chart.ts`, `admin/lib/chart.test.ts`, `admin/lib/format.ts`, `admin/lib/format.test.ts`
- Create: `admin/components/ui/` `Card.tsx` (tự gắn kính theo mức), `Chip.tsx`, `Button.tsx`, `Pill.tsx`, `Icon.tsx` (6 icon nét từ bản mẫu + home, folder, globe), `Sparkline.tsx`, `FlowChart.tsx`, `Bars.tsx`, `Gauge.tsx`, `Donut.tsx`, `HBars.tsx`, `CountUp.tsx`

**Interfaces:**
- Produces:
  - `lgMap(w: number, h: number, radius: number, bezel: number): Uint8ClampedArray` (RGBA; R/G = 128 là không lệch; mép lệch vào trong; dùng đúng công thức của bản mẫu).
  - `type GlassLevel = "off" | "light" | "full"`; `useGlassLevel(): [GlassLevel, () => void]` (bấm xoay vòng light → full → off); `useLens(ref, enabled: boolean)` (ResizeObserver, tạo `<filter>` riêng trong một `<svg><defs>` chung, gỡ filter khi unmount).
  - `scalePoints(data: number[], w: number, h: number, pad: number): [number, number][]`, `smooth(points): string` (đường cong như bản mẫu).
  - `fmtInt(n)` (kiểu `vi-VN`: 1294 → "1.294"), `ago(at: Date, now: Date)` ("vừa xong", "5 phút trước", "2 giờ trước", "3 ngày trước"), `dur(sec)` ("45s", "1p 15s", "1g 2p"), `greet(d: Date)` (trước 11 giờ "Chào buổi sáng", trước 18 giờ "Chào buổi chiều", còn lại "Chào buổi tối"), `pct(a, b)` (1 chữ số thập phân, b = 0 thì "0").
  - `FlowChart` nhận `data: number[]` và `sampleAt: number` (ms), tự trôi bằng rAF ≤ 30 fps, chỉ `setAttribute`. `CountUp` thêm lớp `pop` và bong bóng `+n` khi giá trị tăng (không khi lần đầu).

- [ ] **Step 1: Viết test vitest.** `lgMap(200,100,24,26)`: tâm `[128,128]`; mép trái R > 200, G = 128; mép phải R < 56; mép trên G > 200; mép dưới G < 56; góc (3,3) cả hai > 180; điểm (30,50) `[128,128]`. `scalePoints`: max ở `y = pad`, 0 ở `y = h - pad`, dữ liệu toàn 0 không ra `NaN`. `smooth` bắt đầu bằng `M` và có `n-1` chữ `C`. `ago` ở các mốc 30 giây, 59 phút, 60 phút, 23 giờ, 24 giờ. `dur(75) = "1p 15s"`, `fmtInt(1294) = "1.294"`, `greet` ở 10:59, 11:00, 17:59, 18:00.
- [ ] **Step 2: Chạy** `cd admin && npm test`. Expected: FAIL (module chưa có).
- [ ] **Step 3: Viết code** (lib trước, rồi thành phần).
- [ ] **Step 4: Chạy** `cd admin && npm test && npm run typecheck && npm run lint`. Expected: PASS.

### Task 3: Client API, kiểu dữ liệu, luồng realtime, khung app

**Files:**
- Create: `admin/lib/types.ts`, `admin/lib/api.ts`, `admin/lib/api.test.ts`, `admin/lib/stream.ts`, `admin/lib/stream.test.ts`
- Create: `admin/components/shell/StreamProvider.tsx`, `Sidebar.tsx`, `Header.tsx`, `Toasts.tsx`, `AuthNotice.tsx`
- Modify: `admin/app/layout.tsx` (lưới nền, Sidebar, Header, StreamProvider, Toasts, `<svg>` chứa filter kính)

**Interfaces:**
- Consumes: JSON của 2a và 2b (`/me`, `/overview`, `/stream`, `/timeseries`, `/top-paths`, `/events`, `/contacts`, `/projects`, `/projects/stats`, `/uploads`, `/sessions*`, `/blocked-ips*`, `/customers*`).
- Produces:
  - `types.ts`: kiểu TypeScript khớp từng JSON trên (tên trường camelCase như Go trả).
  - `api.get<T>(path)`, `api.send<T>(method, path, body?)`, `api.upload(file): Promise<{url: string}>`; lỗi ném `ApiError{status: number; code: string}` (`code` lấy từ `{"error"}`; lỗi mạng `status 0, code "network"`); 204 trả `undefined`. Khi 401/403 phát sự kiện để `AuthNotice` hiện.
  - `streamReducer(state, action)`: state `{status: "connecting" | "live" | "reconnecting"; live?: Live; events: LiveEvent[] /* mới nhất trước, tối đa 24 */}`; action `open | error | metrics | event | contact`.
  - `useStream()`: state trên + `onContact(cb)` để đăng ký nhận tin nhắn mới. Đúng một `EventSource("/api/stream")`, đóng trong cleanup của effect.
  - `toast(text, kind?)` (4 giây, trượt vào góc phải trên).
  - Header: `greet(now)` + " · hôm nay có N tin nhắn mới" (N từ `/overview`, tăng khi có tin `contact`), đồng hồ mỗi giây, chip "Realtime · N client SSE" (đỏ "Mất kết nối, đang nối lại…" khi `reconnecting`), chip "Mail chờ gửi: N" (vàng khi > 0), chip "Kính lỏng: Nhẹ/Đầy đủ/Tắt", email từ `/me`. Có tin `contact` thì toast "✉ Tin nhắn mới từ <tên>".

- [ ] **Step 1: Viết test vitest.** `api`: 200 trả JSON; 204 trả `undefined`; 400 `{"error":"title"}` ném `ApiError(400,"title")`; fetch lỗi ném `ApiError(0,"network")`; 401 gọi listener hết phiên. `streamReducer`: giữ tối đa 24 event, mới nhất trước; `metrics` thay `live`; `error` → `reconnecting`; `open` → `live`.
- [ ] **Step 2: Chạy** `cd admin && npm test`. Expected: FAIL.
- [ ] **Step 3: Viết code.**
- [ ] **Step 4: Chạy** `npm test && npm run typecheck && npm run lint && npm run build`. Expected: PASS.

### Task 4: Trang Tổng quan (`/`)

**Files:**
- Modify: `admin/app/page.tsx`
- Create: `admin/components/dashboard/` (`Kpis.tsx`, `RpsCard.tsx`, `DaysCard.tsx`, `ServerCard.tsx`, `FeedCard.tsx`, `PathsCard.tsx`, `SourcesCard.tsx`, `ProjectsCard.tsx`, `ContactsCard.tsx`, `AdminLogCard.tsx`), `admin/lib/dashboard.ts`, `admin/lib/dashboard.test.ts`

**Interfaces:**
- Consumes: `useStream`, `api`, thành phần Task 2.
- Produces: `applyLiveEvent(o: Overview, e: LiveEvent): Overview` (`page_view` +1 lượt xem, `contact_click` +1 bấm, `error` +1 lỗi; tin `contact` +1 tin nhắn) để số tăng ngay không chờ tải lại.
- Nội dung 15 thẻ, đúng `grid-template-areas` của bản mẫu: 6 KPI (lượt xem hôm nay và % so với hôm qua; bấm liên hệ và % trên lượt xem; tin nhắn hôm nay và 7 ngày; lỗi 5xx và p95; đang xem ngay với vòng sóng; request 24 giờ); sparkline của 4 KPI đầu lấy từ `/timeseries?days=14` với `type` lần lượt là `page_view`, `contact_click`, `contact_submit`, `error`; request mỗi giây (`live.rps`); 14 ngày (cột `page_view`, đường `contact_click`, cột mọc lần lượt một lần); máy chủ (RAM/64 MB, CPU %, p95/100 ms, goroutine/60, DB MB, client SSE/10); sự kiện trực tiếp (24 dòng, chớp sáng); trang xem nhiều 7 ngày + phễu (xem → bấm → tin nhắn); tin nhắn theo nguồn (donut); dự án (nổi bật n/4); 4 tin nhắn gần đây; 5 dòng nhật ký quản trị (`/events?type=admin_action&limit=5`).
- Làm mới: `/overview` mỗi 60 giây và khi có tin `contact`; timeseries, top paths, dự án mỗi 5 phút.

- [ ] **Step 1: Viết test** `applyLiveEvent` (mỗi loại event tăng đúng một ô, loại lạ không đổi gì).
- [ ] **Step 2: Chạy** `npm test`. Expected: FAIL.
- [ ] **Step 3: Viết code.**
- [ ] **Step 4: Chạy** `npm test && npm run typecheck && npm run lint && npm run build`. Expected: PASS.

### Task 5: Trang Dự án (`/projects`, `/projects/edit`)

**Files:**
- Create: `admin/app/projects/page.tsx`, `admin/app/projects/edit/page.tsx`, `admin/components/projects/` (`ProjectTable.tsx`, `ProjectForm.tsx`, `LogoDrop.tsx`, `Preview.tsx`, `RowsEditor.tsx`), `admin/lib/projectForm.ts`, `admin/lib/projectForm.test.ts`

**Interfaces:**
- Consumes: `GET/POST /projects`, `PUT/DELETE /projects/{slug}`, `GET /projects/stats?days=7`, `POST /uploads`.
- Produces:
  - `toPayload(form: ProjectFormState): Project` (badges tách bằng dấu phẩy, trim, bỏ rỗng, tối đa 6; dòng trống bị bỏ) và `fromProject(p): ProjectFormState`.
  - `errorText(code: string): string` (tiếng Việt cho `slug, status, title, description, role, badges, rows, siteUrl, sourceUrl, logoUrl, windowTitle, statusLabel, slug_taken, featured_limit, too_large, unsupported_type, unsafe_svg, network`, mã lạ → "Có lỗi, thử lại").
  - `checkLogo(file: File): string | null` (chỉ `image/png`, `image/webp`, `image/svg+xml`, ≤ 512 KB).
- Danh sách: bảng như bản mẫu; công tắc đăng/nháp và sao gửi `PUT` cả object (409 `featured_limit` → toast "Tối đa 4 dự án nổi bật", trả lại trạng thái cũ); 4 thẻ số; nút "+ Dự án mới". Trang sửa: `?slug=` là sửa, không có là tạo; ô nhập có `maxLength` đúng giới hạn Go (tiêu đề 120, mô tả 600, vai trò 160, tiêu đề cửa sổ 60, nhãn trạng thái 30, link 300); slug chỉ sửa được khi tạo; xem trước EN/VI cập nhật khi gõ; lỗi 400 tô đỏ đúng trường; xóa phải xác nhận rồi về danh sách kèm toast.

- [ ] **Step 1: Viết test** `toPayload`/`fromProject` (khứ hồi không mất dữ liệu; 8 badge còn 6), `errorText` (mỗi mã có chữ, mã lạ có chữ mặc định), `checkLogo` (png 100 KB ok; 600 KB lỗi; `image/gif` lỗi).
- [ ] **Step 2: Chạy** `npm test`. Expected: FAIL.
- [ ] **Step 3: Viết code.**
- [ ] **Step 4: Chạy** `npm test && npm run typecheck && npm run lint && npm run build`. Expected: PASS.

### Task 6: Trang Truy cập (`/visits`, `/visits/detail`)

**Files:**
- Create: `admin/app/visits/page.tsx`, `admin/app/visits/detail/page.tsx`, `admin/components/visits/` (`Summary.tsx`, `SessionTable.tsx`, `Journey.tsx`, `LocationPlot.tsx`, `InfoCards.tsx`), `admin/lib/visits.ts`, `admin/lib/visits.test.ts`

**Interfaces:**
- Consumes: `/sessions`, `/sessions/summary?hours=24`, `/sessions/{sid}`, `DELETE /sessions/{sid}`, `/sessions/export.csv`, `/blocked-ips`.
- Produces: `deviceLabel(d)` (`mobile` "Điện thoại", `tablet` "Máy tính bảng", `desktop` "Máy tính", `bot` "Bot", rỗng "—"), `placeLabel(s)` ("Hồ Chí Minh, VN" / "VN" / "—"), `refLabel(r)` (rỗng → "Trực tiếp"), `journey(pages)` → `{path, offsetSec, staySec | null}[]`, `plot(lat, lon, w, h)` → `[x, y]`.
- Danh sách: 4 thẻ thống kê (HBars), chip lọc (Tất cả, Việt Nam, Nước ngoài, Điện thoại, Bot), bảng như bản mẫu, "Tải thêm" theo `next`, nút "Xuất CSV", chip "Giữ IP 30 ngày"; không có phiên → "Chưa có lượt truy cập nào. Beacon của web sẽ gửi dữ liệu sau khi làm kế hoạch 3." Chi tiết: hành trình, tọa độ trên lưới (không có tọa độ → "Chưa có vị trí: chạy local hoặc Cloudflare chưa bật header vị trí"), thẻ mạng (IP hoặc "Đã xóa sau 30 ngày"), thiết bị (kèm UA dạng text), nguồn, link sang khách hàng khi có `customerId`; nút "Chặn IP"/"Bỏ chặn", "Xóa dữ liệu phiên" (xác nhận → về danh sách).

- [ ] **Step 1: Viết test** cho 5 hàm trên (`journey` với 3 trang 0s/40s/100s → offset 0/40/100, stay 40/60/null; `plot(0,0,300,150)` → `[150,75]`).
- [ ] **Step 2: Chạy** `npm test`. Expected: FAIL.
- [ ] **Step 3: Viết code.**
- [ ] **Step 4: Chạy** `npm test && npm run typecheck && npm run lint && npm run build`. Expected: PASS.

### Task 7: Trang Khách hàng (`/customers`, `/customers/detail`)

**Files:**
- Create: `admin/app/customers/page.tsx`, `admin/app/customers/detail/page.tsx`, `admin/components/customers/` (`Kanban.tsx`, `StatusSeg.tsx`, `Notes.tsx`, `Messages.tsx`, `Timeline.tsx`), `admin/lib/customers.ts`, `admin/lib/customers.test.ts`

**Interfaces:**
- Consumes: `/customers`, `/customers/{id}`, `PATCH /customers/{id}`, `/contacts/export.csv`.
- Produces: `STATUSES` (thứ tự và nhãn: new "Mới", contacted "Đã liên hệ", talking "Đang trao đổi", won "Thành công", closed "Đóng"; màu `#a9b4ff, #6cb4ff, #f2c572, #7be0c3, rgba(214,226,248,.55)`), `winRate(list)`, `mailtoHref(email, projectType)` (mã hóa đúng, `subject=Re: <projectType>`), `createAutosave(save, ms = 800)` (gọi `save` một lần sau khi ngừng gõ; trạng thái `idle | saving | saved | error`).
- Danh sách: 4 thẻ số (tổng, mới, đang trao đổi, tỉ lệ chốt), ô tìm theo tên/email, kanban 5 cột, nút "Xuất CSV". Chi tiết: đổi trạng thái (cập nhật ngay, lỗi thì trả lại và toast), mọi tin nhắn, ghi chú tự lưu ("Đang lưu…", "Đã lưu lúc HH:MM:SS", lỗi màu đỏ), dòng thời gian, "Trả lời qua email", "Sao chép email", link sang phiên truy cập.

- [ ] **Step 1: Viết test** `mailtoHref` (tên có dấu, `&`, khoảng trắng được mã hóa), `winRate` (0 khách → 0), `createAutosave` với fake timers (gõ 5 lần trong 800 ms → 1 lần save; save lỗi → `error`).
- [ ] **Step 2: Chạy** `npm test`. Expected: FAIL.
- [ ] **Step 3: Viết code.**
- [ ] **Step 4: Chạy** `npm test && npm run typecheck && npm run lint && npm run build`. Expected: PASS.

### Task 8: Kiểm thử trình duyệt, chụp màn hình, tài liệu, kiểm tra cuối

**Files:**
- Create: `admin/playwright.config.ts`, `admin/e2e/helpers.ts`, `admin/e2e/dashboard.spec.ts`, `admin/e2e/projects.spec.ts`, `admin/e2e/visits.spec.ts`, `admin/e2e/customers.spec.ts`, `admin/e2e/resilience.spec.ts`, `admin/e2e/screens.spec.ts`, `admin/README.md`
- Modify: `README.md` gốc (mục `admin/`, `make dev`)

**Interfaces:**
- Consumes: mọi trang Task 4–7; Go API thật.
- `playwright.config.ts`: `webServer` 1 = Go (`cd ../api && go run ./cmd/neuro-api`, DB và thư mục upload tạm, env giống `make dev-api`, chờ `http://127.0.0.1:8080/healthz`); `webServer` 2 = `npm run dev` (chờ cổng 3001). Chỉ Chromium. Tải Chromium bằng `npx playwright install chromium` (khoảng 170 MB).

- [ ] **Step 1: Viết spec.**
  - `dashboard`: mở `/`, thấy `dev@localhost`; gửi `POST /v1/events` (`page_view`) → số "Lượt xem hôm nay" tăng 1 trong 5 giây và luồng sự kiện có dòng mới; `GET /api/overview` có `system.sseClients == 1`.
  - `projects`: tạo nháp tên `E2E <img src=x onerror=alert(1)>` → hiện đúng chữ, không có `dialog`; bật đăng; bấm sao cho tới khi gặp toast "Tối đa 4 dự án nổi bật".
  - `visits`: gửi beacon có `sid` và header `CF-*` → bảng có "Hồ Chí Minh"; mở chi tiết thấy IP; "Chặn IP" → toast; "Xóa dữ liệu phiên" → không còn trong bảng.
  - `customers`: `POST /v1/contact` (`X-Api-Key: dev-key`) → thẻ ở cột "Mới"; mở chi tiết, chọn "Đang trao đổi" → về danh sách thấy ở cột đó; gõ ghi chú, tải lại trang, ghi chú còn.
  - `resilience`: `page.route("**/api/stream", abort)` → hiện "Mất kết nối"; `page.route("**/api/overview", 401)` → hiện thông báo hết phiên và nút tải lại.
  - `screens`: chụp toàn trang 7 trang ở 2560×1300 và 1280×800 vào `admin/e2e/screens/`.
- [ ] **Step 2: Chạy** `cd admin && npx playwright install chromium && npm run e2e`. Expected: mọi spec PASS. Spec nào đỏ thì sửa code (không sửa spec cho xanh).
- [ ] **Step 3: Tự xem ảnh chụp** bằng công cụ đọc ảnh, so với bản mẫu (bố cục, màu, mật độ, không gradient, không chữ bị cắt). Lệch thì sửa rồi chụp lại.
- [ ] **Step 4: Kiểm tra cuối.** `cd admin && npm run lint && npm run typecheck && npm test && npm run build && npm run e2e` và `grep -rniE "gradient" admin/app admin/components admin/lib | wc -l` → 0; `make test` ở gốc PASS. Viết `admin/README.md` (chạy local, các trang, mức kính, giới hạn đã biết: khúc xạ chỉ Chromium; vị trí cần header Cloudflare).
