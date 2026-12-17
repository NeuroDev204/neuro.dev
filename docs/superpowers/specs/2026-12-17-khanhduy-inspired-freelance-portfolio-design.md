# Freelance Developer Portfolio Redesign (Inspired by `khanhduy.web.app`) — Design Specification

- **Date:** 2026-12-17
- **Branch / Base:** `main` (synced with `origin/main` at `3fbf3bf`)
- **Status:** Approved by user (2026-12-17 — `portfolio-mockup-v2.html` + `khanhduy.web.app` motion & custom cursor system)
- **Supersedes:** `docs/superpowers/specs/2026-11-30-scroll-choreography-portfolio-design.md`

---

## 1. Intent & The Why

Redesign Pham Van Sy's (`neuro`, `neuro.io.vn`) portfolio to project the image of a **trustworthy, end-to-end Freelance Software & AI Developer** — combining:

1. **The visual clarity, light/dark editorial SaaS aesthetic, and outcome-oriented Vietnamese prose of `https://khanhduy.web.app/`**, moving away from the current dark-only cosmic WebGL Earth + scroll-drum interface.
2. **Zero Business Analysis (BA) framing**: unlike the reference site's Fullstack + BA hybrid positioning, every section, discipline, workflow step, and project breakdown reflects a pure **Freelance Full-stack, AI & Systems/DevOps Engineer** who owns architecture, implementation, infrastructure, and production handover.
3. **Full 6-section capability & credential portfolio**: retaining the complete 6-section structure (`01`–`06`) so the site both converts freelance clients (services, process, live demos, brief form, direct Zalo/Email) and serves as a comprehensive credential profile (interactive journey timeline, education/GPA, certifications, CV preview modal) when enterprise clients or recruiters vet background.
4. **Updated career facts**: explicitly incorporating the **DevOps Intern — AWS First Cloud AI Journey (04/2026 – 07/2026)** milestone alongside AIDT HUTECH, Amethyst Medical, Lead and Aim, and 5 real shipped projects.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Visual fidelity to `khanhduy.web.app`'s aesthetic & palette**:
  - Light mode default (`#FAFAFA` page ground, `#FFFFFF` cards/alternating bands, `#18181B` ink, `zinc-200` hairlines) with full Dark mode toggle (`#09090B` ground, `#111114` cards/bands, `zinc-100` ink, `zinc-800` hairlines), persisted in `localStorage` (`portfolio-theme`) with a blocking pre-paint theme script in `app/layout.tsx` to prevent flash of wrong theme.
  - Primary accent color matching `khanhduy.web.app`: **Blue `#2563EB`** (light) / **`#3B82F6` & `#60A5FA`** (dark). Old teal `#0F766E` / `#2DD4BF` brand accent is intentionally retired per user decision.
  - Typography: `Plus Jakarta Sans` (display/headings), `Be Vietnam Pro` (Vietnamese body copy), `JetBrains Mono` (code/metrics/section tags) via `next/font/google`.
- **Outcome-driven Vietnamese-first bilingual copywriting (VI default, EN toggle)**:
  - Polished, articulate Vietnamese prose modeled on `khanhduy.web.app`: clear framing of business/technical problems, engineering contribution, system architecture, quality assurance, and measurable outcomes — no terse bullet fragments, no BA jargon.
  - Strict compile-time VI/EN key and tuple symmetry preserved in `app/i18n/translations.ts`. Default language becomes **`vi`** (matching `khanhduy.web.app` and Vietnamese freelance audience; `[Agent call]`).
- **Preserve & adapt signature interactive assets from `origin/main`**:
  - Keep `MorphixSimulator` (restyled for light/dark `#2563EB` theme) and `BlurVideo` (`/Blur_Demo.webm` + `/Blur_Demo.mp4` + poster) so clients can interact with real shipped software directly inside Section `02` and/or the Project Detail modal.
  - Keep the **Formspree project brief form** (`https://formspree.io/f/meoylvrv`) in Section `06` alongside direct copyable contact channels (Email, Phone/Zalo) and social tilt cards.
- **Full 6-section vertical scroll experience + 2 modals**:
  - Sticky header with top scroll-progress hairline, section links (`01`–`06`), CV button, language switch (`VI`/`EN`), theme toggle, and mobile menu drawer.
  - Hero + infinite Marquee strip + Sections `01` through `06` + Footer + back-to-top button + **CV Preview/Download Modal** + **Project Detail Architecture Modal**.

### Non-Goals
- No Business Analysis (BA), SRS/BPMN, or "Technical BA" positioning anywhere on the site.
- No WebGL Earth globe, GalaxyBackdrop, starfield, or ScrollDrumStage choreography (all removed from active page and cleaned up).
- No backend database, CMS, admin panel, or blog.
- No custom cursor on touch/coarse-pointer devices or when `prefers-reduced-motion: reduce` is active (full desktop pointer-fine `CustomCursor` IS included per user approval).
- No public pricing table or budget-bracket selector in the contact form (user explicitly opted to remove budget tiers so clients describe scope freely in their message).

### Anti-Goals (Failure Conditions)
- Any leftover reference to Nguyễn Khánh Duy, BA/Business Analysis, or his projects/links/socials.
- Keeping the old `#0F766E` / `#2DD4BF` teal palette or dark-only cosmic styling.
- Breaking production integrations:
  - Google AdSense `<script>` in `app/layout.tsx` (`ca-pub-7965148254310152`) and `public/ads.txt`.
  - `/api/download-cv` route serving `public/cv.pdf` as downloadable attachment.
  - Formspree endpoint `https://formspree.io/f/meoylvrv`.
  - Compile-time VI/EN symmetry check in `app/i18n/translations.ts`.
- Inventing unverified metrics, clients, or live URLs (e.g., Blur, Ecommerce API, and Coral remain GitHub repositories / video demos without fake live links; only GreenTech `gtsol.vn` and Morphix `morphix.neuro.io.vn` carry live site links).

---

## 3. Constraints

- **Framework & Toolchain:** Next.js `16.0.8` (App Router), React `19.2.1`, TypeScript `5`, Tailwind CSS `v4` (`@tailwindcss/postcss`), `motion` (`14.14.0`), `react-icons` (`5.5.0`).
- **Tailwind v4 Dark Mode:** Must configure `@custom-variant dark (&:where(.dark, .dark *));` in `app/globals.css` so toggling `.dark` on `<html>` drives all `dark:` utilities reliably in Tailwind v4.
- **Existing Assets in `public/`:**
  - Portrait: `/profile.webp`
  - Brand icon / favicon: `/neuro-icon.webp`, `/favicon.png`
  - Project visuals: `/logos/greentech.png`, `/logos/morphix.svg`, `/logos/coral.svg`, `/blur.webp`, `/blur-demo-poster.webp`, `/Blur_Demo.webm`, `/Blur_Demo.mp4`, `/ecommerce.jpg`
  - CV PDF: `/cv.pdf` (downloaded via `/api/download-cv`)
  - Certificate PDFs: `/Java Foundations Professional Certificate by JetBrains.pdf`, `/Ethical_Hacker_Badge20241110-28-uzwtcw.pdf`, `/Spring boot 3, Spring 6 & Hibernate For beginners.pdf`, `/Practical Nextjs & React - Build A real Webapp with nextjs.pdf`, `/Hands-On React. Build advanced React Js Frontend with expert.pdf`, `/Java MasterClass.pdf`
- **Accessibility & Performance:** Respect `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`; video autoplay paused when offscreen or under reduced motion; keyboard navigation (`Escape`, `ArrowLeft`/`ArrowRight` in Project modal; `Escape` in CV modal); clean `npm run lint` and `npm run build` with 0 errors.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs |
|---|---|---|
| **A — Faithful `khanhduy.web.app` palette & 6-section frame + live interactive demos & Formspree brief *(Selected)*** | Rebuilds portfolio in vertical scroll with exact `#FAFAFA` / `#09090B` + `#2563EB` blue palette, `Plus Jakarta Sans` + `Be Vietnam Pro` + `JetBrains Mono`, all 6 sections (`01`–`06`) rewritten for a Freelance Dev (zero BA), while embedding `MorphixSimulator`, `BlurVideo`, and Formspree brief form alongside direct Email/Phone/Zalo & CV modal. | Visually close in color to `khanhduy.web.app` (both HUTECH graduates), but matches the exact clean blue look the user wants while showcasing interactive demos and freelance lead capture that the reference site lacks. |
| **B — Same structure as A, but with `neuro`'s legacy Teal `#0F766E` accent** | Identical layout, copy, and features as A, swapping `#2563EB` blue for `#0F766E` / `#2DD4BF` teal for brand separation. | Rejected by user: user explicitly chose the `#2563EB` blue palette of `khanhduy.web.app` and did not want to retain the old teal color. |
| **C — Strict 1:1 static clone of `khanhduy.web.app`** | Drops `MorphixSimulator`, `BlurVideo`, and the Formspree brief form; uses only static project cards/modals and direct contact links. | Lighter initial scope, but discards the user's strongest real-world proof points (interactive Morphix simulator, Blur demo video) and weakens freelance brief conversion. |

**Why A won:** User explicitly selected Approach A — full 6-section Freelance Dev + Credential structure, exact `#FAFAFA`/`#09090B` + `#2563EB` visual design from `khanhduy.web.app`, 100% Pham Van Sy's own facts (no BA), keeping interactive demos and Formspree brief form.

---

## 5. Architecture & Detailed Design

### 5.1 Design Tokens & Visual System (User-approved from `khanhduy.web.app`)
- **Theme Mode:** Light default, toggleable Dark mode (`localStorage` key `portfolio-theme`). Blocking inline `<script>` in `app/layout.tsx` sets `.dark` class and `colorScheme` before first paint (suppress hydration mismatch on `<html>`).
- **Palette:**
  - Light: ground `#FAFAFA`, elevated surface `#FFFFFF`, primary ink `#18181B` (`zinc-950` headings), secondary ink `zinc-600`, muted `zinc-500`, borders `zinc-200/80`.
  - Dark: ground `#09090B`, elevated surface `#111114`, primary ink `zinc-50` / `zinc-100`, secondary ink `zinc-400`, muted `zinc-500`, borders `zinc-800/80`.
  - Accent: `#2563EB` (light primary, hover `#1D4ED8`), `#3B82F6` / `#60A5FA` (dark primary/text), soft tint `#2563EB/10` (light) & `#3B82F6/15` (dark).
  - Status badges: Emerald (`#10B981`) for availability pulse & "Live" indicators.
- **Typography:**
  - `--font-display`: `Plus Jakarta Sans` (weights 500, 600, 700; `latin`, `vietnamese`).
  - `--font-sans`: `Be Vietnam Pro` (weights 400, 500, 600; `latin`, `vietnamese`).
  - `--font-mono`: `JetBrains Mono` (weights 400, 500; `latin`, `vietnamese`).
- **Layout Rhythm & Airy Text Density (Approved in `portfolio-mockup-v2.html`):**
  - Centered editorial container `max-w-6xl mx-auto px-6` (matching `khanhduy.web.app`).
  - Alternating surface cadence between `#FAFAFA` / `#09090B` and `#FFFFFF` / `#111114` separated by `border-b border-zinc-200/80 dark:border-zinc-800/80`.
  - **Low-text editorial density:** 1-sentence lead bio in Hero, clean portrait frame without heavy metadata box underneath, 1-sentence discipline & workflow cards with inline mono tool strings (no 3rd sub-block in Section `01`), concise project cards with deep 4-layer architecture inside `ProjectModal`, compact 2-column row for `Neuro Ecommerce API` + `Coral DSP`, 6 horizontal tech tier rows, 1-sentence timeline nodes, and 4 concise FAQs.
- **Motion & Custom Cursor System (Matching `khanhduy.web.app`, User-requested):**
  - **`CustomCursor` (desktop `(hover: hover) and (pointer: fine)` & non-reduced-motion only):**
    1. Ambient radial blue spotlight (`160px` spring-tracked glow).
    2. 2D `<canvas>` smooth tapering blue ribbon trail + click burst particles (6 sparks per click).
    3. Expanding click ripple ring (`border-[#2563EB] dark:border-[#60A5FA]`).
    4. Magnetic morphing outer ring: `default` (32×32 subtle zinc circle), `snap` (morphs around interactive buttons/links/chips `<= 380×165` with subtle ±5px magnetic pull & blue tint), `reticle` (28×28 rotated 45° diamond over large clickable cards), `text` (4×24 blue I-beam over inputs/textareas).
    5. Contextual floating pill label (`data-cursor-label`, e.g. `Xem dự án`, `GitHub`, `Zalo`, `LinkedIn`, `Morphix`, `Xem CV`) with `↗` icon and automatic viewport edge-flipping.
    6. Precision 6px inner blue dot (`stiffness: 950, damping: 40`).
  - **Motion Primitives (`motion/react`):**
    - `BlurReveal` (opacity + `y: 26` + `blur(8px) → 0` on scroll, ease `[0.22, 1, 0.36, 1]`).
    - `StaggerGroup` & `StaggerItem` (`rise`, `slideRight`, `scalePop`, `flipUp`, `blur`).
    - `AnimatedDivider` (`scaleX: 0 → 1` hairline).
    - `CountUpValue` (ease-out-quart counter for Hero metrics `5`, `120+`, `24`, `3.27`).
    - `TiltCard` (3D perspective `rotateX`/`rotateY` + mouse-following radial spotlight glow).
    - `Magnetic` (subtle cursor pull on primary CTA buttons).

### 5.2 Navigation & Global Chrome
- **Sticky Header (`h-16`, `backdrop-blur-md`):**
  - Left: Brand mark (`neuro` / `Phạm Văn Sỹ` with `/neuro-icon.webp`).
  - Center (desktop): 5 anchor links — `Chuyên môn` (`#chuyen-mon`), `Dự án` (`#du-an`), `Công nghệ` (`#cong-nghe`), `Hành trình` (`#hanh-trinh`), `Liên hệ` (`#lien-he`) — highlighting the active section on scroll.
  - Right: Language pill (`VI` / `EN`), Light/Dark theme toggle button, `Xem CV` button (opens CV Modal), and mobile hamburger drawer.
  - Bottom edge of header: 2px `#2563EB` scroll progress bar bound to `useScroll()`.
- **Global UI utilities:**
  - Floating scroll-to-top button (appears after scrolling past Hero).
  - **CV Modal** (`CVModal`): Mirrors `khanhduy.web.app`'s A4 interactive CV modal — renders a crisp, print-ready **bilingual (VI/EN) A4 HTML resume** dynamically populated from Pham Van Sy's up-to-date portfolio data (AI Engineer at AIDT HUTECH, DevOps Intern at AWS First Cloud AI Journey `04/2026–07/2026`, Amethyst Medical, Lead and Aim, HUTECH GPA `3.27`, 5 projects, certifications — zero BA). Includes a top toolbar with `VI`/`EN` preview switch, Fit-to-width / Zoom controls, `In / Lưu PDF` (`window.print()` with dedicated `@media print` A4 stylesheet), and a secondary `Tải CV.pdf gốc` link pointing to `/api/download-cv` so the existing download endpoint remains intact.
  - **Project Detail Modal** (`ProjectModal`): Triggered by clicking any project card in Section `02` or clicking a project chip in Section `03`'s Skill Matrix. Displays full breakdown (Organization/Year/Role, Problem/Challenge, Engineering Architecture, 4-Layer Stack breakdown, Quality & Performance notes, Measurable Outcomes, live/GitHub links, and embedded interactive `MorphixSimulator` or `BlurVideo` when viewing Morphix or Blur) + Previous/Next project navigation (`ArrowLeft` / `ArrowRight`, `Escape` to close).

### 5.3 Page Sections & Freelance Copywriting Blueprint

#### Hero (`#gioi-thieu`) + Marquee Strip
- **Layout:** Asymmetric 2-column grid (`lg:grid-cols-12`, text `7` cols left, portrait card `5` cols right), followed by a 4-column Key Metrics bar and an infinite editorial Marquee strip below.
- **Content (VI — EN mirrors accurately):**
  - Availability badge (green pulsing dot): `Sẵn sàng nhận dự án Freelance & hợp tác kỹ thuật`
  - Greeting + Name: `Xin chào, tôi là` → **`Phạm Văn Sỹ (neuro)`**
  - Headline: `Kỹ sư Phần mềm & AI · Freelance Full-stack & Systems.`
  - Lead bio (1 crisp sentence): `Thiết kế, lập trình và bàn giao trọn gói Web doanh nghiệp, Backend chịu tải, AI tiếng Việt và hạ tầng Cloud.`
  - CTAs (wrapped with `Magnetic` on primary):
    - Primary (`bg-[#2563EB]`): `Xem & Tải CV` (opens CV Modal)
    - Secondary (bordered): `Xem dự án thực tế →` (scrolls to `#du-an`)
    - Secondary (bordered): `Trao đổi dự án` (scrolls to `#lien-he`)
  - Right Column: Clean minimal portrait frame (`/profile.webp`) without heavy metadata slab underneath (matching `khanhduy.web.app` v2 mockup).
  - **4 Hero Metrics Cards:**
    1. `5 sản phẩm` — `Bàn giao thực tế` (`Web doanh nghiệp, AI, Microservices & Native`)
    2. `120+ lượt tải` — `Morphix (Rust)` (`Khởi động < 15 ms · 30+ định dạng offline`)
    3. `24 ms` — `PhoBERT ONNX` (`Kiểm duyệt realtime · Nhanh hơn 1.48×`)
    4. `GPA 3.27` — `KTPM · HUTECH` (`Sinh viên Tiêu biểu 24–25 · Cloud & AI`)
  - **Editorial Marquee Strip** (pure engineering/freelance capabilities, zero BA):
    `Thiết kế & Lập trình Web trọn gói · Backend Microservices chịu tải · Tích hợp AI & NLP tiếng Việt · Kiến trúc API & Bảo mật JWT/OAuth2 · Hạ tầng Docker & AWS Cloud · Phần mềm Native Rust & C++ · Tối ưu hiệu năng & Bàn giao sạch`

#### `01.` Định vị & Dịch vụ Freelance (`#chuyen-mon`)
- **Heading:** `01. Định vị & Chuyên môn cốt lõi`
- **Headline:** `Xây dựng trọn gói từ kiến trúc kỹ thuật đến sản phẩm vận hành thật.`
- **Subtitle:** `Làm việc trực tiếp với khách hàng và đội ngũ kỹ thuật — không qua trung gian, tối ưu hiệu năng, bảo mật và khả năng mở rộng ngay từ bản đầu tiên.`
- **Part A — 4 Trụ cột Dịch vụ & Năng lực (2×2 grid, 1 crisp sentence + inline mono tools line per card):**
  1. `01` **Website Doanh nghiệp & MVP** — Thiết kế và lập trình trọn gói web song ngữ, chuẩn SEO, tải nhanh trên mọi thiết bị. (`Next.js · React · TypeScript · Tailwind CSS`)
  2. `02` **Backend & API chịu tải** — Thiết kế CSDL, REST API, bảo mật JWT/OAuth2, Redis Lock chống overselling và thanh toán VNPay. (`Java · Spring Boot · Kafka · Redis · MySQL`)
  3. `03` **Tích hợp AI & NLP thực chiến** — Fine-tune PhoBERT, tối ưu suy luận ONNX độ trễ thấp và tích hợp LLM qua FastAPI. (`PyTorch · PhoBERT · ONNX Runtime · FastAPI`)
  4. `04` **Cloud, DevOps & Phần mềm Native** — Triển khai Docker, CI/CD trên AWS Cloud và xây dựng ứng dụng desktop siêu nhẹ. (`AWS Cloud · Docker · CI/CD · Rust · C++`)
- **Part B — Quy trình triển khai dự án 4 bước (4-column horizontal flow, 1 crisp sentence each; no redundant 3rd commitment block so Section `01` stays airy like `khanhduy.web.app`):**
  1. `01 · Chốt phạm vi` — Thống nhất tính năng, kiến trúc và mốc thời gian trước khi code.
  2. `02 · Demo mỗi tuần` — Giao bản chạy thật định kỳ để khách kiểm tra và góp ý sớm.
  3. `03 · Đo kiểm kỹ` — Test API, tối ưu tốc độ tải và rà soát bảo mật trước khi golive.
  4. `04 · Bàn giao trọn gói` — Triển khai production, giao 100% source Git và tài liệu vận hành.

#### `02.` Dự án tiêu biểu (`#du-an`)
- **Heading:** `02. Dự án tiêu biểu`
- **Subtitle:** `Các hệ thống thực tế đã thiết kế, lập trình và bàn giao từ sản phẩm khách hàng đến mã nguồn mở.`
- **Layout (Approved in v2):** Concise editorial showcase cards (3 featured 2-column rows for **GreenTech**, **Morphix** with live `MorphixSimulator`, and **Blur** with `BlurVideo`, followed by a compact 2-column row pairing **Neuro Ecommerce API** and **Coral DSP**). Each card displays only crisp low-text essentials (`organization · year`, Title, category, 1-sentence summary, 1-line highlight, compact stack pills, CTA buttons); the full adaptive 4-layer architecture grid (`layers`), Challenge, Architecture, and Outcomes live inside **`ProjectModal`** on click (`data-cursor-label="Xem dự án"`).
- **Adaptive 4-Slot Architecture Breakdown per card (`[Agent call]`):** Instead of forcing rigid `Product / Frontend / Backend / Infra & AI` labels onto native or backend-only software (which would cause awkward `N/A` cells), every project defines a typed 4-item `layers: readonly [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }, { label: string; value: string }]` tuple tailored accurately to that project (preserving visual 4-cell symmetry and strict `AssertExact` VI/EN compile-time checks). Where a project has no numerical benchmark (e.g., GreenTech, Neuro Ecommerce API), `ProjectModal` presents verified qualitative outcomes and engineering quality notes without inventing numbers.
  1. **GreenTech Solution (`gtsol.vn`)** — *Freelance · Website Doanh nghiệp Điện mặt trời* (`2025 – 2026`, Khách hàng: GreenTech Solution, Vai trò: Freelance Full-stack Developer — làm trọn gói).
     - Layers: `Phạm vi` (Trọn gói 1 người · Mockup → Production) · `Frontend` (Next.js · Tailwind CSS · Responsive) · `Đa ngôn ngữ` (Song ngữ VI / EN · 6 tuyến trang chính) · `Triển khai` (Live production · `gtsol.vn`).
     - Visual: Custom clean browser-frame showcase with `/logos/greentech.png` + route architecture preview (`/`, `/products`, `/services`, `/solutions`, `/about`, `/contact` · VI/EN) + `Mở trang thực tế ↗` (`https://gtsol.vn`) + `Xem chi tiết kiến trúc`.
  2. **Morphix — Công cụ xử lý file offline từ chuột phải** — *Open-source · Native Desktop (Rust)* (`2025 – Hiện tại`, `v0.1.7`, GPL-3.0, 120+ lượt tải, `< 15 ms`, ~28 MB RAM, 30+ định dạng).
     - Layers: `Core Engine` (Rust native · `< 15 ms` · ~28 MB RAM) · `Tích hợp HĐH` (Context menu Windows Explorer & Linux) · `Xử lý Media` (30+ định dạng qua FFmpeg & PDFium) · `Phân phối` (GPL-3.0 · Bộ cài ~24.1 MB · 120+ lượt tải).
     - Visual: **Embedded live `MorphixSimulator`** (restyled to `#FAFAFA`/`#111114` + `#2563EB` blue) so visitors can click files and test conversions right on the page + `Mở trang ↗` (`https://morphix.neuro.io.vn`) + `GitHub ↗` + `Xem chi tiết kiến trúc`.
  3. **Blur — Nền tảng Mạng xã hội Microservices & AI Kiểm duyệt Realtime** — *AI & Distributed Systems · Case Study* (`11/2024 – 2025`, Team 3, Vai trò: Backend & AI Engineer).
     - Layers: `Frontend` (React 18 · TypeScript · Redux Toolkit · WebRTC) · `Backend` (Spring Boot · 5 Microservices · Kafka · CQRS/Saga) · `AI & NLP` (PhoBERT v2 · ONNX Runtime · FastAPI · 24 ms) · `Dữ liệu & Hạ tầng` (Neo4j · MongoDB · Redis · Keycloak · Docker).
     - Visual: **Embedded `BlurVideo`** (`/Blur_Demo.webm`, `/Blur_Demo.mp4`, poster `/blur-demo-poster.webp`) with play/pause control + `24 ms · PhoBERT ONNX` badge + `GitHub ↗` + `Xem chi tiết kiến trúc`.
  4. **Neuro Ecommerce API — Hệ thống Backend TMĐT chịu tải Flash Sale** — *Backend · E-Commerce* (`09/2025 – 11/2025`, Team 3, Vai trò: Backend Developer).
     - Layers: `Backend API` (Spring Boot · RESTful API · OpenAPI/Swagger) · `Chống tranh chấp` (Redis Distributed Lock cho Flash Sale) · `Thanh toán & Bảo mật` (VNPay · JWT · RBAC · AOP Logging) · `Dữ liệu & Báo cáo` (MySQL · JPA · Xuất báo cáo Excel `.xlsx`).
     - Visual: `/ecommerce.jpg` preview with `Redis Lock · VNPay` badge + `GitHub ↗` + `Xem chi tiết kiến trúc`.
  5. **Coral DSP — Tăng cường âm thanh toàn hệ thống Linux** — *Native Systems & Audio DSP* (`2025`, Open-source, AGPL-3, ~35–42 ms, float32 pipeline, kiểm thử trên 5 distro).
     - Layers: `Xử lý DSP` (C++ · Pipeline float32 · EQ / Bass / Surround) · `Hệ thống Linux` (Virtual Sink · PipeWire & PulseAudio) · `Framework` (JUCE · Độ trễ ~35–42 ms) · `Triển khai` (Cài một dòng lệnh · Kiểm thử trên 5 distro).
     - Visual: Clean technical card frame with `/logos/coral.svg` + DSP pipeline summary + `GitHub ↗` + `Xem chi tiết kiến trúc`.

#### `03.` Hệ sinh thái Công nghệ & Kỹ năng (`#cong-nghe`)
- **Heading:** `03. Hệ sinh thái Công nghệ & Kỹ năng`
- **Subtitle:** `Các công nghệ thực chiến được kiểm chứng trực tiếp qua dự án khách hàng và sản phẩm đã bàn giao.`
- **Part A — Tháp / Tầng Công nghệ đã sử dụng (Grouped Tiers styled like `khanhduy.web.app`):**
  - Tầng 1 — Frontend & Giao diện Web: `Next.js`, `React`, `TypeScript`, `Tailwind CSS`, `HTML5 / CSS3`, `Redux Toolkit`
  - Tầng 2 — Backend & Microservices: `Java`, `Spring Boot`, `Spring Cloud`, `FastAPI`, `Python`, `RESTful API`, `Kafka`, `WebRTC / Socket.IO`
  - Tầng 3 — AI / NLP & Tối ưu mô hình: `PyTorch`, `PhoBERT`, `ONNX Runtime`, `Google Gemini API`, `Scikit-learn`
  - Tầng 4 — Cơ sở dữ liệu & Caching: `MySQL`, `PostgreSQL`, `MongoDB`, `Neo4j`, `Redis`
  - Tầng 5 — Cloud, DevOps & Bảo mật: `AWS Cloud`, `Docker & Compose`, `CI/CD (GitHub Actions)`, `Linux`, `Keycloak / OAuth2 / JWT`, `Nginx`
  - Tầng 6 — Hệ thống & Native: `Rust`, `C++`, `JUCE`, `FFmpeg / PDFium`, `PipeWire / PulseAudio`
- **Part B — Ma trận Kỹ năng liên kết Dự án Thực tế (Interactive 4-Pillar Filter Matrix):**
  - 4 clickable pillar tabs (`Web & Full-stack`, `Backend & Microservices`, `AI & NLP Production`, `Cloud, DevOps & Native`).
  - Selecting a pillar shows the concrete skills in that pillar AND dynamically lists the exact real projects where those skills were applied (clicking any linked project opens its `ProjectModal`).
- **Part C — Năng lực phối hợp & Tư duy kỹ sư (4 concise cards):**
  - Tư duy kiến trúc & đo đạc hiệu năng · Giao tiếp kỹ thuật rõ ràng, minh bạch tiến độ · Làm chủ độc lập từ thiết kế đến vận hành · Học nhanh công nghệ mới & xử lý sự cố thực tế.

#### `04.` Cây hành trình & Kinh nghiệm (`#hanh-trinh`)
- **Heading:** `04. Hành trình & Kinh nghiệm (2022 — 2026+)`
- **Subtitle:** `Quá trình học tập, thực chiến doanh nghiệp, triển khai Cloud/DevOps và xây dựng sản phẩm độc lập.`
- **Controls (matching `khanhduy.web.app`):**
  - Branch filter tabs: `Toàn bộ hành trình` (`all`), `Kinh nghiệm làm việc` (`work`), `Học tập & Nền tảng` (`learning`), `Cột mốc & Sản phẩm` (`milestone`).
  - Sort toggle button: `Thứ tự: 2026+ → 2022` / `Thứ tự: 2022 → 2026+` (default newest-first so freelance clients see current AIDT / AWS / Freelance experience immediately).
- **Timeline Nodes (100% Pham Van Sy's real milestones):**
  1. **`2026 — Hiện tại` (`work`)** — **Kỹ sư AI (AI Engineer) & Freelance Full-stack Developer** · *Viện Trí tuệ Nhân tạo & Chuyển đổi số (AIDT), HUTECH & Độc lập*
     - Nghiên cứu, xây dựng và triển khai các hệ thống AI ứng dụng; đồng thời nhận thiết kế & lập trình trọn gói website doanh nghiệp (tiêu biểu: GreenTech Solution `gtsol.vn`) và duy trì mã nguồn mở (Morphix, Coral).
  2. **`04/2026 — 07/2026` (`work`)** — **DevOps Intern — AWS First Cloud AI Journey** · *AWS First Cloud AI Journey (3 tháng)*
     - Thực hành kiến trúc hạ tầng AWS Cloud, tự động hóa CI/CD, containerization (Docker) và quy trình vận hành/giám sát các dịch vụ web & AI trên môi trường cloud.
  3. **`09/2025 — 11/2025` (`work`)** — **Backend Developer Intern** · *Amethyst Medical Việt Nam*
     - Thiết kế lược đồ cơ sở dữ liệu MySQL, phát triển RESTful API bằng Spring Boot, tích hợp bảo mật JWT cùng đăng nhập Google & Facebook OAuth2.
  4. **`06/2025 — 09/2025` (`work`)** — **IT Support & Tối ưu Website** · *Lead and Aim Technology Solutions*
     - Thiết kế lại và tối ưu website doanh nghiệp trên WordPress nhằm cải thiện trải nghiệm người dùng và quản trị nội dung; kiểm thử thiết bị phần cứng (barcode scanner) và đại diện kỹ thuật tại sự kiện triển lãm.
  5. **`2024 — 2025` (`milestone`)** — **Sinh viên Tiêu biểu HUTECH & Ship sản phẩm thực tế (Blur, Morphix)** · *HUTECH & Open-Source*
     - Đạt danh hiệu Sinh viên Tiêu biểu năm học 2024–2025; xây dựng hệ thống Microservices + PhoBERT ONNX (`Blur`) và ra mắt công cụ Rust `Morphix` đạt 120+ lượt tải.
  6. **`2022 — 2026` (`learning`)** — **Kỹ sư Kỹ thuật Phần mềm (GPA 3.27/4.0)** · *Đại học Công nghệ TP.HCM (HUTECH)*
     - Đào tạo chính quy ngành Kỹ thuật Phần mềm với nền tảng OOP, cấu trúc dữ liệu, cơ sở dữ liệu quan hệ & đồ thị, kiến trúc phân tán và kỹ nghệ phần mềm.
- **Lower Grid (3 structured credential blocks matching `khanhduy.web.app`):**
  1. **Trình độ học vấn:** ĐH Công nghệ TP.HCM (HUTECH) · Kỹ thuật Phần mềm (2022–2026) · `GPA 3.27/4.0` · `Sinh viên Tiêu biểu 2024–2025` · `Song ngữ Việt – Anh`.
  2. **Chứng nhận & Chứng chỉ (clickable to open PDF in new tab):**
     - `Java Foundations Professional Certificate` — JetBrains
     - `Ethical Hacker Badge` — Cisco Networking Academy (2024)
     - `Spring Boot 3, Spring 6 & Hibernate` — Udemy
     - `Practical Next.js & React` — Udemy
  3. **Định hướng & Mục tiêu phát triển (Freelance & Engineering track, zero BA):**
     - `01 · Hiện tại & Ngắn hạn` — **Đối tác Freelance Kỹ thuật Toàn diện**: Đồng hành cùng doanh nghiệp vừa & nhỏ và startup để xây dựng website, hệ thống backend API và tính năng AI chạy ổn định, dễ bảo trì.
     - `02 · Dài hạn` — **Systems & AI Solutions Architect**: Thiết kế các kiến trúc phần mềm phân tán, hạ tầng cloud tự động hóa và sản phẩm AI/Native hiệu năng cao phục vụ quy mô lớn.

#### `05.` Trao đổi nhanh — FAQ (`#trao-doi-nhanh`)
- **Heading:** `05. Trao đổi nhanh`
- **Subtitle:** `Một vài câu hỏi thường gặp từ khách hàng và đối tác trước khi bắt đầu một dự án phần mềm.`
- **4 Accordion Items (concise 1–2 sentence answers, zero BA, matching `khanhduy.web.app` density):**
  1. **Bạn nhận triển khai những loại dự án Freelance nào?** (Website doanh nghiệp song ngữ, MVP sản phẩm web, Backend/API chịu tải, tích hợp AI/NLP và triển khai Docker/AWS.)
  2. **Quy trình làm việc và theo dõi tiến độ ra sao?** (Chốt phạm vi & kiến trúc trước khi code, sau đó demo bản chạy thật mỗi tuần để khách nghiệm thu từng mốc.)
  3. **Khách hàng có nhận toàn bộ mã nguồn sau khi bàn giao?** (Có — bàn giao 100% Git repository, cấu hình triển khai và tài liệu vận hành đầy đủ.)
  4. **Bạn làm độc lập hay có thể phối hợp cùng team sẵn có?** (Linh hoạt cả hai: tự làm trọn gói như GreenTech `gtsol.vn` hoặc tham gia làm kỹ sư Backend/AI/DevOps cùng đội nội bộ.)

#### `06.` Liên hệ hợp tác (`#lien-he`)
- **Heading:** `06. Liên hệ hợp tác`
- **Subtitle:** `Đang cần triển khai website, hệ thống Backend/AI hay tìm kỹ sư đồng hành cho dự án mới? Gửi mô tả ngắn gọn hoặc liên hệ trực tiếp — tôi phản hồi trong 1 ngày làm việc.`
- **2-Column Upper Grid (`lg:grid-cols-12`):**
  - **Left Column (`5` cols) — Kênh liên hệ trực tiếp (khanhduy.web.app style):**
    - Email trực tiếp: `phamvansy204@gmail.com` + nút `Sao chép` (với trạng thái `Đã sao chép`) + nút `Gửi Email`.
    - Điện thoại & Zalo: `0978 275 054` + nút `Sao chép`, nút `Gọi` (`tel:0978275054`), nút `Zalo` (`https://zalo.me/0978275054`). `[Agent call]`: Included public phone/Zalo from `cv.pdf` to match `khanhduy.web.app`'s direct-contact convenience; user can ask to hide phone anytime.
    - Địa điểm: `TP. Thủ Đức (Quận 9), TP. Hồ Chí Minh` (Nhận dự án toàn quốc & remote).
    - Nút `Xem & Tải hồ sơ CV` (mở CV Modal) + `Tải CV.pdf` trực tiếp (`/api/download-cv`).
  - **Right Column (`7` cols) — Form gửi Brief Dự án gọn nhẹ (Formspree `https://formspree.io/f/meoylvrv`):**
    - Streamlined form with **no budget bracket selector** (per user decision):
      - `name` (Họ tên)
      - `email` (Email)
      - `projectType` (Nhu cầu / Loại dự án — 6 pills: `Website doanh nghiệp`, `Tính năng AI`, `Backend / API`, `Cloud / DevOps`, `MVP trọn gói`, `Hợp tác / Khác`; submitted to Formspree using canonical English strings: `Business Website`, `AI Feature`, `Backend / API`, `Cloud / DevOps`, `Full MVP`, `Collaboration`)
      - `timeline` (Thời gian dự kiến — optional pills: `Càng sớm càng tốt`, `1–3 tháng`, `Linh hoạt` → `ASAP`, `1–3 months`, `Flexible`)
      - `message` (Chi tiết bài toán / dự án)
    - Restyled cleanly in `#FFFFFF` / `#111114` with `#2563EB` focus rings & selected pill states; clear inline loading, success, and fallback error states (with `mailto:phamvansy204@gmail.com` fallback).
- **Lower Band — Kết nối qua nền tảng (Spotlight / 3D Tilt Cards matching `khanhduy.web.app`):**
  - Cards for verified channels only (no fake placeholder socials): **Zalo** (`0978 275 054`), **GitHub** (`@NeuroDev204`), **LinkedIn** (`in/syvan2004`), **Morphix** (`morphix.neuro.io.vn`).

#### Footer
- Clean single-bar footer (`bg-white dark:bg-[#111114] border-t border-zinc-200 dark:border-zinc-800`):
  - `© 2026 Phạm Văn Sỹ (neuro) · Kỹ sư Phần mềm & AI · Freelance Developer`
  - Verified icon links (Zalo, GitHub, LinkedIn, Morphix)
  - `Xem & Tải CV` button + `Lên đầu trang` anchor (`#gioi-thieu`).

---

## 6. Cleanup & File Impact Summary

- **Removed from active rendering & deleted (dead cosmic/scroll-drum code):**
  - `app/components/EarthGlobe.tsx`, `app/components/GalaxyBackdrop.tsx`, `app/components/ScrollDrumStage.tsx`, and `app/components/beats/*`.
  - Unused earth texture references (leave or clean unused `public/textures/*` — `[Agent call]`: keep `public/` media untouched unless strictly needed, or remove unused `public/textures/` only if confirmed unused elsewhere; safer to leave `public/` files intact and only remove dead React components).
- **Updated core files:**
  - `app/layout.tsx`: Load `Plus_Jakarta_Sans`, `Be_Vietnam_Pro`, `JetBrains_Mono`; update metadata for Freelance AI & Systems Developer (`lang="vi"` default); add blocking theme-init `<script>` (`portfolio-theme`, light default); **preserve Google AdSense `<script>`**.
  - `app/globals.css`: Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));`, light/dark tokens (`#FAFAFA` / `#09090B`, `#2563EB`), editorial marquee keyframes, clean scrollbars, focus rings.
  - `app/providers.tsx`: Wrap `<MotionConfig reducedMotion="user">`, `<ThemeProvider>`, `<LanguageProvider>`.
  - `app/i18n/LanguageContext.tsx`: Default to `"vi"`, preserve `localStorage` key `"portfolio-language"`.
  - `app/i18n/translations.ts`: Complete structured VI/EN content dictionary with compile-time `AssertExact` symmetry preserved.
  - `app/components/MorphixSimulator.tsx` & `app/components/BlurVideo.tsx`: Restyled cleanly to match `#FAFAFA`/`#111114` surfaces and `#2563EB` blue accent in both light and dark modes.
  - New modular components under `app/components/`: `ThemeContext.tsx`, `motion/MotionPrimitives.tsx`, `motion/CustomCursor.tsx`, `Navigation.tsx`, `HeroSection.tsx`, `MarqueeStrip.tsx`, `ExpertiseSection.tsx`, `ProjectsSection.tsx`, `ProjectModal.tsx`, `TechEcosystemSection.tsx`, `JourneySection.tsx`, `FaqSection.tsx`, `ContactSection.tsx`, `CvModal.tsx`, `ScrollToTopButton.tsx`, `Footer.tsx`.
- **Untouched preserved files:**
  - `app/api/download-cv/route.ts`
  - `public/ads.txt`, `public/cv.pdf`, `public/profile.webp`, `public/Blur_Demo.*`, `public/logos/*`, certificates PDFs.

---

## 7. Agent Calls Made (Reviewable by User)

The following implementation details were settled cleanly without blocking the user and can be adjusted on approval:
1. **Default language set to `vi`** (Vietnamese first, with `VI/EN` toggle) to match `khanhduy.web.app` and local freelance clients.
2. **Direct Phone & Zalo (`0978 275 054`) displayed in Contact** (taken from `public/cv.pdf`) alongside the Formspree brief form; easy to hide if privacy is preferred.
3. **Project Showcase (`02`) uses clean vertical editorial cards + Project Modal** rather than scroll-hijacked horizontal pinning, ensuring smooth interaction with `MorphixSimulator` and `BlurVideo` on desktop and mobile.
4. **Adaptive 4-slot architecture layers per project (`layers` tuple of 4 `{ label, value }` pairs)** instead of fixed `Product / Frontend / Backend / Infra & AI`, keeping visual 4-cell symmetry without awkward `N/A` entries or invented benchmarks on native/backend-only projects.
5. **Custom desktop mouse cursor (`CustomCursor`)** matching `khanhduy.web.app` (ambient radial spotlight, canvas ribbon trail + click sparks, expanding click ripple, magnetic snap/reticle/text ring, `data-cursor-label` pill, 6px precision dot) — explicitly requested by user, gated strictly to `(hover: hover) and (pointer: fine)` and disabled under `prefers-reduced-motion`.
6. **Verified-only social grid (4 cards: Zalo, GitHub, LinkedIn, Morphix)** — no fabricated Facebook/Instagram/YouTube links.

---

## 8. What's Left to the Builder

- Exact component prop interfaces, motion spring physics/durations, and responsive Tailwind utility classes within the defined layout rhythm.
- Exact micro-copy phrasing for the English (`en`) translation mirroring the approved Vietnamese (`vi`) tone and structure while passing `AssertExact`.
- Refactoring/cleaning unused components (`EarthGlobe`, `GalaxyBackdrop`, `ScrollDrumStage`, `beats/*`) cleanly without breaking ESLint or TypeScript checks.
- Verification steps: `npm run lint`, `npm run build`, and visual/functional checks across light mode, dark mode, VI/EN toggle, modals, simulator, video, and Formspree form validation.
