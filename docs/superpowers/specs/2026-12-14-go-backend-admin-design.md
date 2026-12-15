# Neuro API — backend Go cho neuro.io.vn (thiết kế)

Ngày: 2026-12-14 · Trạng thái: **đã duyệt** 2026-12-14

## 1. Mục đích và lý do

Portfolio `neuro.io.vn` (Next.js 16 trên Vercel) hiện để toàn bộ nội dung dự án cứng trong `app/i18n/translations.ts`, và form liên hệ (`app/components/beats/ContactBeat.tsx`) gửi thẳng lên Formspree (`formspree.io/f/meoylvrv`) mà site không lưu lại gì. `@emailjs/browser` có trong `package.json` nhưng không dùng. Chủ site muốn:

1. Đăng dự án mới lên "kho dự án" mà không phải sửa code. Chỉ làm được khi đăng nhập tại `admin.neuro.io.vn`.
2. Khi khách gửi form liên hệ: gửi email cho chủ site **và** lưu email người gửi vào database.
3. Ghi log và xem dashboard.
4. Tốn ít tài nguyên, vì backend chạy trên **máy ở nhà** (cùng máy với `tutor.neuro.io.vn`, đi qua Cloudflare).
5. Không bao giờ mất dữ liệu.
6. Làm chỉn chu, để chính backend này thành một dự án giới thiệu trên site ("Neuro API — the backend behind this site").

Chủ site đã chọn **Go** sau khi so sánh với Java/Spring Boot (~250–400 MB RAM, trùng với hai dự án Java đã có) và TypeScript + Next (không có chỗ để kể chuyện tối ưu tài nguyên, khó thành một dự án riêng).

## 2. Mục tiêu, không làm, không được để xảy ra

**Mục tiêu**
- Đăng, sửa, ẩn và sắp thứ tự dự án qua admin. Có nội dung EN/VI, logo, badge, link.
- Form liên hệ: lưu vào DB và gửi email thông báo.
- Dashboard: đếm theo ngày lượt xem trang, lượt bấm liên hệ, lượt gửi liên hệ, lỗi; danh sách liên hệ mới nhất; nhật ký thao tác admin.
- RAM khi chạy khoảng 20–40 MB, một binary.
- Mất tối đa khoảng 1 giây dữ liệu khi hỏng ổ.
- Repo công khai đạt chuẩn giới thiệu: test, CI, README có số đo thật, OpenAPI.

**Không làm**
- Nhiều tài khoản hoặc phân quyền. Chỉ có một admin là chủ site.
- Chuyển các beat làm tay (Morphix simulator, Blur video, Systems) vào DB. Các beat này vẫn tĩnh.
- Thay Google Analytics, hay theo dõi người dùng theo từng cá nhân.
- Chuyển site chính khỏi Vercel trong giai đoạn này. Chủ site đã chọn giữ Vercel trước. Sau này sẽ chuyển web sang Cloudflare thành một bước riêng, nhiều khả năng bằng xuất tĩnh (`output: "export"`) + Worker cho form liên hệ + deploy hook khi đăng dự án. Vì vậy hai route `app/api/revalidate` và `app/api/contact` phải mỏng, logic để trong hàm dùng chung, dễ chuyển sang Worker. Go API vẫn ở máy nhà sau Cloudflare Tunnel.

**Không được để xảy ra** (có xảy ra thì coi như thất bại, dù code chạy được)
- Site chính lỗi hoặc chậm đi khi máy nhà tắt.
- Mất một tin nhắn liên hệ.
- Lộ email khách, key hoặc secret trong repo công khai hay trên API công khai.
- Backend thành thứ ngốn RAM trên máy nhà.

## 3. Ràng buộc

- Máy nhà có thể tắt bất cứ lúc nào, và mạng đi qua Cloudflare Tunnel. Cloudflare đang dùng sẵn cho `tutor.neuro.io.vn`.
- Site chính ở Vercel. Domain `neuro.io.vn` trỏ Vercel.
- `translations.ts` có kiểm tra khi compile rằng EN và VI có cùng key và cùng độ dài tuple (`AssertExact`).
- Repo `neuro.dev` dùng Next 16, React 19, Tailwind 4, `motion`. Không thêm thư viện cho vài dòng code.

## 4. Các phương án đã cân nhắc

| | Cách | Kết luận |
|---|---|---|
| **A (đã chọn)** | Go tự viết (`net/http`, `slog`) + SQLite + Litestream → Cloudflare R2. Admin dùng `html/template` + htmx nhúng vào binary | RAM thấp nhất. Code hoàn toàn của chủ site, nên đáng giới thiệu |
| B | PocketBase (Go + SQLite, có sẵn admin) | Nhanh hơn, nhưng admin và dashboard là giao diện chung, ít giá trị khi giới thiệu |
| C | Go + PostgreSQL | Tốn 60–150 MB, thừa với lượng dữ liệu của một portfolio |
| — | Java / Spring Boot | Bỏ: tốn RAM, trùng stack các dự án đã có |
| — | TypeScript + Next + DB thuê | Bỏ: không thành dự án giới thiệu được |

## 5. Kiến trúc

```
Khách ──► neuro.io.vn (Vercel, Next)
            │  server fetch, ISR (cache) + webhook revalidate
            │  /api/contact (route Next) ──► api.neuro.io.vn/v1/contact
            │  sendBeacon /v1/events
            ▼
  Cloudflare (Tunnel + Access cho admin.*)
            ▼
  Máy nhà: neuro-api (Go, :8080) ◄── litestream replicate -exec  ──► R2 (bản sao DB)
            │ SQLite (WAL) ./data/neuro.db
            └─ logo upload ──► R2 bucket công khai (link CDN)
```

- Một tiến trình Go phục vụ cả hai host, phân biệt theo header `Host`:
  - `api.neuro.io.vn`: API công khai `/v1/*`.
  - `admin.neuro.io.vn`: giao diện admin.
- Litestream khởi chạy Go như tiến trình con (`litestream replicate -exec`) dưới một unit systemd duy nhất.

## 6. Dữ liệu (SQLite)

Pragma khi mở DB: `journal_mode=WAL`, `synchronous=FULL`, `busy_timeout=5000`, `foreign_keys=ON`. Driver là `modernc.org/sqlite` (không cần CGO). Migration dạng file SQL đánh số, nhúng vào binary và chạy khi khởi động.

- **projects**: `id, slug (unique), status (draft|published), featured (bool, tối đa 4 dự án published), sort_order, window_title, status_label_en, status_label_vi, title_en, title_vi, description_en, description_vi, role_en, role_vi, badges (JSON array), rows (JSON array {label, badge_en, badge_vi}), logo_url, site_url, source_url, created_at, updated_at`
  - `rows` là các dòng trong khung cửa sổ của thẻ, giống danh sách route của thẻ GreenTech.
- **contacts**: `id, idempotency_key (unique), name, email, project_type, budget, timeline, message, created_at, notified (bool), source (direct|fallback-import|formspree-import)`. Giữ đủ các trường form hiện có, form không bị rút gọn.
- **events**: `id, type (page_view|contact_click|contact_submit|error|admin_action), path, meta (JSON), visitor_hash, created_at`
  - `visitor_hash` = SHA-256(IP + user-agent + salt đổi mỗi ngày). Không lưu IP thô.
  - Event loại `error` và `admin_action` giữ vĩnh viễn. `page_view` giữ 180 ngày (lựa chọn của tôi).

Dữ liệu khởi tạo: GreenTech Solution, nội dung đầy đủ ở Phụ lục A.

## 7. API công khai (`api.neuro.io.vn`)

| Method | Path | Ghi chú |
|---|---|---|
| GET | `/v1/projects` | Chỉ dự án `published`, sắp theo `sort_order`. Có `?featured=1` để lọc. Header cache `s-maxage=60` |
| GET | `/v1/projects/{slug}` | Một dự án published. Không có thì trả 404 |
| POST | `/v1/contact` | Chỉ nhận khi có header `X-Api-Key` bằng secret dùng chung với Next. Trình duyệt không gọi thẳng |
| POST | `/v1/events` | Nhận `page_view` và `contact_click`. CORS chỉ cho `https://neuro.io.vn`. Giới hạn 60 lần/phút mỗi IP |
| GET | `/v1/stats` | Số liệu tổng hợp cho thẻ giới thiệu: uptime, RAM (RSS), p95 độ trễ 24 giờ, số request 24 giờ, số dự án. Không có dữ liệu cá nhân |
| GET | `/healthz` | Kiểm tra sống |

Kiểm tra dữ liệu ở mọi chỗ nhận từ bên ngoài:
- Email: đúng định dạng, tối đa 254 ký tự.
- Message: 1–5000 ký tự. Name: tối đa 100 ký tự.
- `project_type` phải nằm trong danh sách form hiện có.
- Body tối đa 16 KB.

## 8. Form liên hệ (không được mất tin)

1. Form trong `ContactBeat` gửi tới route Next mới `app/api/contact/route.ts` (chạy trên Vercel), thay cho Formspree. Mỗi lần gửi kèm một `idempotency_key` (UUID tạo ở trình duyệt). Go bỏ qua bản trùng, nên Go chậm mà route vẫn gửi fallback cũng không thành hai bản ghi khi nhập lại.
2. Route Next kiểm tra Cloudflare Turnstile (chống spam, miễn phí), kiểm tra dữ liệu, rồi gọi `POST api.neuro.io.vn/v1/contact` với timeout 4 giây.
3. Go lưu vào `contacts` **trước**, sau đó gửi email thông báo qua Resend HTTP API (dùng `net/http`, không thêm thư viện).
   - Gửi lỗi: để `notified=false`. Một vòng lặp nền gửi lại mỗi 5 phút.
   - Dashboard hiện các tin chưa gửi được email.
4. Nếu Go không trả lời hoặc trả 5xx, route Next gửi email thẳng cho chủ site qua Resend. Tiêu đề email có `[FALLBACK]`, nội dung có đủ trường kèm khối JSON.
   - Admin có nút "Nhập tin fallback": dán khối JSON đó vào để đưa vào DB với `source=fallback-import`.
5. Người dùng chỉ thấy "đã gửi" khi bước 3 hoặc bước 4 thành công. Nếu cả hai lỗi thì báo lỗi và hiện email liên hệ trực tiếp.

## 9. Admin (`admin.neuro.io.vn`) — **thay thế bởi §18**: giao diện làm bằng Next, Go chỉ còn JSON API + SSE. Phần xác thực, CSRF, upload logo và các trang chức năng bên dưới vẫn đúng.

- **Xác thực hai lớp:**
  1. Cloudflare Access (đăng nhập bằng mã OTP gửi về email của chủ site) chặn trước host admin.
  2. Go kiểm tra JWT trong header `Cf-Access-Jwt-Assertion` với public key của team Access (tải và cache bản JWKS), kiểm tra `aud` và email. JWT sai thì trả 403.
  - Go không tự làm mật khẩu hay phiên đăng nhập.
- **Chống CSRF:** mọi request thay đổi dữ liệu phải có `Origin` bằng `https://admin.neuro.io.vn`.
- **Các trang:**
  - Dashboard: biểu đồ cột 30 ngày vẽ bằng SVG từ server, ô số tổng, liên hệ mới, lỗi gần nhất, tin chưa gửi được email.
  - Dự án: danh sách, tạo, sửa, đổi `draft`/`published`, sắp thứ tự, upload logo.
  - Liên hệ: danh sách, xem chi tiết, xuất CSV, nhập tin fallback.
  - Log: lọc theo loại event.
- **Upload logo:** PNG, SVG hoặc WebP, tối đa 512 KB, đổi tên theo hash nội dung, đẩy lên bucket R2 công khai qua `minio-go`. SVG được kiểm tra không chứa `<script>` và `on*=`.
- **Sau khi lưu hoặc đổi trạng thái dự án:** Go gọi webhook revalidate của Next (mục 10) để site cập nhật ngay.
- Mọi thao tác admin ghi event `admin_action`.

## 10. Thay đổi phía Next (`neuro.dev/web`; mọi đường dẫn `app/...`, `public/...` dưới đây nằm trong `web/`)

1. **Đưa demo đã duyệt vào code.** Demo ở `/home/neuro/.claude-tmp/claude-1000/s/716185558948/scratchpad/neuro-demo` (thư mục tạm, có thể bị xóa; nội dung chính ghi lại dưới đây):
   - Beat mới `ClientBeat` nằm giữa Systems và Capabilities. Nav: `"Freelance"` cho cả EN và VI.
   - Nút "Start a project" của Hero nhảy tới beat cuối (index 6).
   - Mô tả Coral mới, không có chữ FxSound:
     - Badge: `C++, JUCE, PipeWire · PulseAudio, AGPL-3`. Trạng thái: `~35–42 ms`.
     - EN: "Virtual sink with EQ, bass and surround, float32 pipeline, one-line install, tested on 5 distros."
     - Khung EQ ghi `48 kHz · float32`.
   - Logo GreenTech: `public/logos/greentech.png`, lấy từ `https://gtsol.vn/logo-mark.png`.
2. **ClientBeat đọc dự án từ API.**
   - Server component gọi `GET /v1/projects` với `revalidate: 300`. `app/page.tsx` hiện là client component, nên cần một lớp server bọc ngoài để fetch rồi truyền dữ liệu xuống.
   - Nếu API lỗi: dùng `app/data/projects.fallback.json` (đã commit, có GreenTech) để build và trang không bao giờ trống.
   - Beat chỉ hiện dự án có `featured=true` (admin chặn quá 4). Có 1 dự án thì dùng bố cục hai cột như demo; 2–4 dự án thì dùng lưới 2 cột với thẻ gọn (lựa chọn của tôi). Cuối beat có nút "Xem tất cả dự án" dẫn tới `/projects`.
   - **Trang `/projects`** (chủ site chọn): liệt kê mọi dự án published theo `sort_order`, dùng thẻ gọn. Server component, `revalidate: 300`, dùng fallback JSON khi API lỗi.
   - **Trang `/projects/[slug]`:** thẻ đầy đủ (bố cục hai cột như demo), có link Visit/Source. Dùng `generateStaticParams` từ API (hoặc từ fallback), slug lạ thì trả 404. Cần thêm `GET /v1/projects/{slug}` ở Go.
   - Hai trang mới dùng chung nền và màu của site, đầu trang có logo và link về trang chủ. Không dùng nav kiểu drum (lựa chọn của tôi).
3. **`app/api/revalidate/route.ts`:** nhận secret, gọi `revalidatePath("/")`.
4. **`app/api/contact/route.ts`:** như mục 8. Bỏ Formspree khỏi `ContactBeat` và gỡ `@emailjs/browser` khỏi `package.json`. Một lần duy nhất: xuất CSV lịch sử từ Formspree rồi nhập qua admin (`source=formspree-import`).
5. **Beacon:** gửi `page_view` khi tải trang và `contact_click` khi bấm CTA liên hệ, bằng `navigator.sendBeacon`. Gửi lỗi thì bỏ qua.
6. **Thẻ "Neuro API — the backend behind this site":** nằm trong Systems hoặc ClientBeat (người làm chọn chỗ hợp bố cục), hiện `/v1/stats` với `revalidate: 60`. API tắt thì ẩn phần số, giữ mô tả và link repo.

## 11. Không mất dữ liệu

- **Litestream** sao lưu liên tục lên R2, khoảng 1 giây một lần. Mỗi ngày giữ một snapshot, lưu 30 ngày.
- **Logo** nằm trên R2 nên không phụ thuộc máy nhà.
- **`scripts/restore.sh`:** khôi phục DB từ R2 vào thư mục trống. Phải chạy thử một lần trước khi coi là xong, và ghi thời gian khôi phục vào README.
- **Giám sát:** `/healthz` được theo dõi bằng một dịch vụ ngoài miễn phí (người làm chọn). Litestream lỗi thì ghi event `error` để dashboard hiện.

## 12. Log

- `slog` dạng JSON ra stdout, systemd/journald giữ và xoay vòng.
- Mỗi request ghi một dòng: method, path, status, thời gian xử lý, request id.
- Một ring buffer trong RAM giữ độ trễ 24 giờ để tính p95 cho `/v1/stats`.

## 13. Repo, triển khai và chất lượng

**Cấu trúc repo (chủ site chọn): monorepo `neuro.dev`, chia hai thư mục.**

```
neuro.dev/
├── web/    ← toàn bộ Next.js hiện có (app/, public/, package.json, next.config.ts, ...), chuyển bằng git mv để giữ lịch sử
├── api/    ← backend Go (go.mod tại đây)
├── docs/   ← giữ ở gốc
└── Makefile  ← make dev chạy cả web và api
```

- Khi chuyển vào `web/`, phải đặt **Root Directory = `web`** trong project Vercel **trước khi push**. Nếu không, bản deploy tiếp theo của `neuro.io.vn` sẽ build lỗi. Đây là bước thủ công trên dashboard Vercel, ghi trong checklist.
- CI dùng `paths` filter: thay đổi trong `api/**` chỉ chạy job Go; trong `web/**` chỉ chạy lint/typecheck/build Next.
- Các mục dưới đây trước ghi "repo `neuro-api`" nay đều hiểu là thư mục `api/`.

- **Thư mục `api/`:** cấu trúc gợi ý `cmd/neuro-api`, `internal/{store,httpapi,admin,mail,auth}`, `migrations/`, `templates/` (template, htmx). Không đặt tên `web/` bên trong `api/` để khỏi nhầm với thư mục Next.
- **Cấu hình qua biến môi trường.** `.env.example` không chứa giá trị thật. CI chạy gitleaks.
- **Test:**
  - Handler dùng `httptest`.
  - Phần lưu DB dùng SQLite tạm.
  - Phần xác thực JWT dùng key tự ký.
  - Luồng contact gồm cả nhánh gửi email lỗi.
- **CI:** GitHub Actions chạy `go vet`, `go test -race`, build, gitleaks.
- **Triển khai:** binary và một unit systemd chạy `litestream replicate -exec`. Dockerfile là tùy chọn. Thêm hostname `api.` và `admin.` vào cloudflared đang có.
- **README:** sơ đồ kiến trúc; bảng số đo thật (RSS khi rảnh, p95, kích thước binary, thời gian khôi phục); hướng dẫn khôi phục; `openapi.yaml`.

## 14. Thứ tự làm (giai đoạn này chỉ chạy local, xem mục 17)

0. Tách repo: `git mv` toàn bộ Next vào `web/`, tạo `api/` và `Makefile` gốc. Kiểm tra `cd web && npm run build` vẫn chạy.
1. Đưa demo (GreenTech + Coral) vào `neuro.dev`, nội dung vẫn tĩnh.
2. Lõi `neuro-api`: DB, migration, `/v1/projects`, `/v1/contact`, `/v1/events`, gửi mail, test.
3. Admin + xác thực Access + upload R2 + dashboard.
4. **Hoãn** tới khi chủ site cho phép: triển khai lên máy nhà, cấu hình Cloudflare, Litestream → R2, chạy thử khôi phục. Giai đoạn này chỉ viết sẵn file cấu hình và checklist.
5. Next đọc từ API: fallback JSON, route contact, beacon, revalidate.
6. Thẻ giới thiệu "Neuro API" + README số đo.

## 15. Để người làm tự quyết

- Bố cục chi tiết của trang admin, dùng htmx ở mức nào.
- Thư viện router (chỉ `net/http` của Go 1.22+ là đủ, ưu tiên dùng).
- Dịch vụ giám sát `/healthz`.
- Chỗ đặt thẻ "Neuro API" (Systems hay ClientBeat).
- Thời gian giữ `page_view` (đề xuất 180 ngày).

## 16. Lựa chọn của tôi (chủ site chưa xác nhận riêng)

Trang `/projects` không dùng nav kiểu drum; Resend làm dịch vụ gửi email; Cloudflare Turnstile chống spam; Cloudflare Access làm lớp đăng nhập; tối đa 4 dự án trong ClientBeat; nav ghi "Freelance";  giữ `page_view` 180 ngày.

## 17. Chạy local trước (giai đoạn hiện tại)

Máy đang dùng để code **không phải** máy nhà. Chủ site muốn xem mọi thứ chạy ở local trước khi triển khai. Một lệnh `make dev` (hoặc script tương đương) phải dựng được toàn bộ:

| Phần | Production | Local |
|---|---|---|
| Host | `api.` / `admin.neuro.io.vn` | `api.localhost:8080` / `admin.localhost:8080`. Trình duyệt hiện đại tự trỏ `*.localhost` về máy mình |
| Đăng nhập admin | JWT của Cloudflare Access | `AUTH_MODE=dev`: bỏ qua JWT, coi như email admin. Chỉ chạy được khi server lắng nghe trên `127.0.0.1`; khởi động sẽ báo lỗi nếu `AUTH_MODE=dev` mà bind địa chỉ khác |
| Logo | Bucket R2 công khai | Thư mục `./data/uploads`, phục vụ tại `/uploads/*` (cùng interface lưu file) |
| Email | Resend | `MAIL_MODE=log`: ghi email ra log thay vì gửi |
| Turnstile | Key thật | Key test luôn-đúng do Cloudflare công bố |
| Litestream | Đẩy lên R2 | Tùy chọn: đẩy vào thư mục `./data/replica` để thử khôi phục ở local |
| Next | Vercel | `npm run dev` với `NEXT_PUBLIC_API_URL=http://api.localhost:8080` |

Backend nằm trong `neuro.dev/api/`. Chưa push việc tách thư mục cho tới khi Root Directory trên Vercel đã đổi sang `web`.

## Phụ lục A. Nội dung GreenTech (từ demo đã duyệt)

- slug `greentech`, window_title `gtsol.vn`, status_label `Live` / `Đang chạy`, site_url `https://gtsol.vn`, logo `https://gtsol.vn/logo-mark.png` (256×256 PNG, hiển thị trên nền trắng bo góc).
- badges: `Freelance`, `Solo build` / `Làm một mình`, `Next.js · Tailwind`.
- title: "GreenTech Solution — solar company website" / "GreenTech Solution — website công ty điện mặt trời".
- description EN: "Designed and built the whole bilingual website for a Vietnamese solar engineering company, as the only developer." VI: "Thiết kế và lập trình toàn bộ website song ngữ cho công ty kỹ thuật điện mặt trời, là lập trình viên duy nhất."
- role: "Role: freelance developer · whole site" / "Vai trò: lập trình viên freelance · toàn bộ website".
- rows (label → badge EN / VI): `/` → Home / Trang chủ; `/products` → Products / Sản phẩm; `/services` → EPC · O&M · TDD; `/solutions` → Solar · Grid · BESS; `/about  /contact` → VI / EN.
- Tiêu đề beat: eyebrow "Client Work" / "Dự án khách hàng"; title "Freelance, end to end" / "Freelance, trọn gói"; description "Websites I design and build alone for real businesses, from first mockup to production." / "Website tôi tự thiết kế và lập trình một mình cho doanh nghiệp thật, từ bản mẫu đầu tiên tới lúc chạy thật."

## 18. Cập nhật 2026-12-14: admin là app Next, dashboard realtime kiểu liquid glass

Chủ site chọn: giao diện admin làm **hoàn toàn bằng Next + Tailwind**, dashboard thật đẹp, phong cách liquid glass, biểu đồ và số liệu cập nhật **realtime**, hiệu ứng bắt mắt. Sắp tới web chính cũng chuyển từ Vercel sang Cloudflare.

**Thay đổi so với §9 và §5**
1. Go **không** render HTML admin (bỏ `html/template` + htmx). Go chỉ có JSON API dưới `/admin/v1/*` và luồng SSE `GET /admin/v1/stream`.
2. Thư mục mới `admin/` trong monorepo: app Next riêng, `output: "export"` (xuất tĩnh, client-side) nên chuyển sang Cloudflare chỉ cần đưa file lên. Triển khai tại `admin.neuro.io.vn`. Tách khỏi `web/` để thư viện và hiệu ứng nặng không làm chậm portfolio.
3. **Cùng origin:** trình duyệt gọi `admin.neuro.io.vn/api/*`. Production: một route/Worker của Cloudflare chuyển `/api/*` thành `/admin/v1/*` tới Go qua Tunnel. Local: `admin/next.config` rewrite `/api/:path*` → `http://127.0.0.1:8080/admin/v1/:path*`. Nhờ cùng origin nên không cần CORS và cookie của Cloudflare Access đi kèm bình thường.
4. Xác thực vẫn là hai lớp (Cloudflare Access + Go kiểm tra JWT). Thêm chống CSRF: mọi request không phải GET/HEAD/OPTIONS phải có `Origin` bằng `NEURO_ADMIN_ORIGIN`.

**Realtime (SSE)**
- Một kết nối `text/event-stream`, tự nối lại, nhắc `: ping` mỗi 15 giây để Cloudflare không cắt kết nối rảnh. Tối đa 10 client; client chậm bị ngắt, không làm chậm bên phát.
- Ba loại tin: `metrics` (mỗi 2 giây: request mỗi giây trong 60 giây gần nhất, p95, RAM, CPU, goroutine, uptime), `event` (mỗi page_view, contact_click, contact_submit, error, admin_action vừa xảy ra), `contact` (tin nhắn mới).
- Ngày (hôm nay, biểu đồ 30 ngày) tính theo múi giờ `NEURO_TZ` (mặc định `Asia/Ho_Chi_Minh`).

**Dashboard (khối nội dung, giao diện chi tiết làm ở kế hoạch 2b sau khi chọn wireframe)**
1. Số liệu lớn: lượt xem hôm nay, lượt bấm liên hệ, tin nhắn mới, lỗi, số tin chưa gửi được email.
2. Biểu đồ vùng realtime: request mỗi giây, 60 giây gần nhất.
3. Biểu đồ cột lượt xem 30 ngày + vòng tròn theo trang.
4. Sức khỏe máy nhà: p95, RAM, CPU, uptime.
5. Luồng sự kiện trực tiếp.

**Phong cách (đã thay bằng §19):** kính mờ nhiều lớp + viền sáng, nền chuyển màu chậm, biểu đồ vẽ bằng SVG + `motion` (không dùng thư viện biểu đồ), số đếm tăng dần mượt, chấm nháy khi có sự kiện mới, tối là mặc định, tôn trọng `prefers-reduced-motion`. Hiệu ứng khúc xạ kiểu Apple (bộ lọc SVG trong `backdrop-filter`) chỉ chạy trên Chrome; Safari và Firefox rơi về kính mờ thường.

**Kế hoạch:** 2a = Go: xác thực admin, SSE, API đọc, CRUD dự án, upload logo, nhập tin nhắn. 2b = app `admin/` (brief → 3 wireframe A/B/C → chọn → dựng).

**Giới hạn đã biết:** SSE đi qua Cloudflare Tunnel hoạt động tốt nhưng bị ngắt khi máy nhà tắt; giao diện phải hiện trạng thái "mất kết nối" và tự nối lại.

## 19. Cập nhật 2026-12-14 (chiều): giao diện chốt qua bản mẫu, thêm 3 trang, lưu dữ liệu truy cập chi tiết

Chủ site xem bản mẫu chạy trên localhost qua nhiều vòng góp ý rồi nói "ổn rồi đấy, lập kế hoạch làm đi". Bản mẫu được lưu tại `docs/superpowers/specs/assets/2026-12-14-admin-mock.html` (mở thẳng bằng trình duyệt; dữ liệu giả lập). Đây là bản thiết kế hình ảnh chính thức cho `admin/`.

**Giao diện đã chốt (thay phần "Phong cách" ở §18)**
1. Tông xanh dương lạnh, dịu. **Không dùng gradient ở bất kỳ đâu**: nền, thẻ, biểu đồ, avatar, thanh tiến độ đều là màu phẳng. Đây là yêu cầu trực tiếp của chủ site.
2. Bố cục dày, thẻ nhỏ gọn (số lớn 26px), **trải hết chiều ngang** (màn hình chủ site rộng 2560px, không giới hạn max-width). Thanh icon bên trái có 4 mục: Tổng quan, Dự án, Truy cập, Khách hàng.
3. Dashboard có 15 thẻ: 6 thẻ số (lượt xem hôm nay so với hôm qua, bấm liên hệ và tỉ lệ, tin nhắn hôm nay và 7 ngày, lỗi 5xx và p95, đang xem ngay, request 24 giờ), request mỗi giây, 14 ngày (cột lượt xem + đường lượt bấm), 6 đồng hồ máy chủ (RAM, CPU, p95, goroutine, dung lượng DB, client SSE), sự kiện trực tiếp, trang xem nhiều + phễu liên hệ, tin nhắn theo nguồn, dự án, tin nhắn gần đây, nhật ký quản trị. Thanh đầu trang có lời chào theo giờ, đồng hồ, trạng thái realtime, số mail chờ gửi, mức kính, email admin.
4. "Sức sống" đến từ chuyển động, không từ màu: đường request trôi liên tục, số nảy kèm `+n` khi tăng, vòng sóng ở "Đang xem ngay", thông báo trượt khi có tin nhắn mới, cột 14 ngày mọc lần lượt, sự kiện mới chớp sáng.
5. Kính kiểu **Apple Liquid Glass**: nền phía sau bị khúc xạ ở mép thẻ như thấu kính (bản đồ dịch chuyển tính riêng cho kích thước và bo góc của từng thẻ, đưa vào `backdrop-filter`; chỉ Chrome/Edge, trình duyệt khác rơi về kính mờ), thẻ gần trong suốt, viền sáng ở cạnh trên-trái, lưới mờ 48px trên nền để thấy được khúc xạ. Đã bỏ hình khối trôi phía sau và hiệu ứng nhiễu. Có ba mức **Tắt / Nhẹ / Đầy đủ**, mặc định **Nhẹ** (chỉ thanh đầu, thanh icon, 6 thẻ số) vì khúc xạ trên mọi thẻ làm giật trên màn 2560px.
6. Hiệu năng là yêu cầu: chủ site đã thấy bản mẫu giật. Chuyển động theo từng khung hình chỉ cập nhật thuộc tính SVG (không dựng lại DOM), biểu đồ request tối đa 30 khung/giây, không dùng nền `fixed`, không đổi transform của thẻ kính khi hover.

**Ba trang mới**
1. **Dự án:** bảng dự án (logo, công tắc đăng/nháp, sao nổi bật tối đa 4, lượt xem 7 ngày, lượt bấm site/mã nguồn) và trang sửa/tạo (form EN/VI, kéo thả logo, xem trước như trên site, hiệu quả 7 ngày, xóa).
2. **Truy cập:** thống kê 24 giờ (quốc gia·thành phố, thiết bị, trình duyệt, nguồn), lọc (tất cả, Việt Nam, nước ngoài, điện thoại, bot), bảng phiên (IP, vị trí, thiết bị, trình duyệt, nguồn, số trang, thời lượng). Trang chi tiết phiên: hành trình từng trang, vị trí trên lưới tọa độ, IP, thiết bị, User-Agent, nguồn, nút chặn IP và xóa dữ liệu phiên.
3. **Khách hàng:** tin nhắn gộp theo email thành từng khách; bảng kanban theo trạng thái; trang chi tiết có đổi trạng thái, ghi chú nội bộ tự lưu, mọi tin nhắn, dòng thời gian, trả lời qua email, link tới phiên truy cập đã gửi form.

**Thay đổi về dữ liệu cá nhân (thay nguyên tắc "không lưu IP thô" ở §6 và package `privacy`)**
Chủ site muốn xem IP, vị trí, thiết bị từng lượt truy cập. Các điểm dưới đây là đề xuất của tôi; chủ site đã xem chúng và bảo lập kế hoạch nhưng chưa xác nhận từng điểm:
1. IP và User-Agent chỉ nằm trong bảng `sessions`, tự xóa (đặt NULL) sau **30 ngày**; vị trí và thiết bị đã phân tích thì giữ tới khi phiên bị dọn (180 ngày). Bảng `events` vẫn không có IP.
2. Vị trí lấy từ header của Cloudflare (bật Managed Transform "Add visitor location headers", miễn phí): quốc gia, vùng, thành phố, tọa độ, múi giờ. Không tải cơ sở dữ liệu GeoIP, không thêm thư viện. Chính xác tới thành phố, **không có nhà mạng**. Chạy local thì không có vị trí.
3. Thiết bị, hệ điều hành, trình duyệt, bot: phân tích User-Agent bằng một parser nhỏ viết tay.
4. Phiên nhận biết bằng mã ngẫu nhiên (`sid`, UUID) do beacon tạo và giữ trong `sessionStorage`. Form liên hệ gửi kèm `sid` để nối khách hàng với phiên. Nguồn truy cập chỉ lưu **tên miền** (không lưu đường dẫn, query).
5. Web phải có dòng thông báo thu thập dữ liệu (Nghị định 13/2023/NĐ-CP) **trước khi** beacon mới chạy thật: làm ở kế hoạch 3. Chặn IP chỉ áp dụng cho beacon (form liên hệ đi qua server Next nên không mang IP thật của khách).

**Khách hàng:** khóa là email viết thường. Trạng thái: `new` (Mới), `contacted` (Đã liên hệ), `talking` (Đang trao đổi), `won` (Thành công), `closed` (Đóng; cột này là lựa chọn của tôi, bản mẫu chỉ có 4 cột). Khách đang "Đóng" gửi tin nhắn mới qua form thì quay về "Mới"; tin nhắn nhập từ dữ liệu cũ không đổi trạng thái.

**Kế hoạch:** 2b = Go (phiên truy cập, khách hàng, thống kê dự án, các số mới của dashboard). 2c = app `admin/` dựng theo bản mẫu, kèm kiểm thử trình duyệt tự động và chụp màn hình. Kế hoạch 3 (web) nhận thêm: beacon gửi `sid, ref, screen, lang`, sự kiện `project_click`, form gửi `sid`, dòng thông báo dữ liệu.
