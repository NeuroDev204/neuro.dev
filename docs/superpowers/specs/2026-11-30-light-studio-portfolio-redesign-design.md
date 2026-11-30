# Light Studio Portfolio Redesign — Design Specification

- **Date:** 2026-11-30
- **Status:** Approved (user replied "duyệt" on 2026-11-30)
- **Supersedes:** `docs/superpowers/specs/2026-10-05-freelance-ai-engineer-portfolio-design.md`
- **Visual Reference Approved:** `.superpowers/brainstorm/620546-1796008489/content/portfolio-mockup-v7.html`

---

## 1. Intent & The Why

Redesign Pham Van Sy's (`neuro`) portfolio on `neuro.io.vn` so visitors immediately recognize **professionalism, disciplined engineering workflow, and real shipped product quality** — moving away from the previous dark-neon/aurora "AI template" look to a luminous, spacious, light-first studio design.

The redesign also brings two major real-world updates:
1. **Adding Morphix** (`https://morphix.neuro.io.vn/`, `https://github.com/NeuroDev204/morphix`) as a flagship live product alongside **Blur**.
2. **Updating career credentials**: Pham Van Sy has graduated in Software Engineering from HUTECH and currently works as an **AI Engineer at the Institute of Artificial Intelligence & Digital Transformation (AIDT), HUTECH**.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Serve all 3 audiences without clutter:**
  1. **Freelance clients** (clear Capabilities, How I Work process, project brief form via Formspree).
  2. **Recruiters & Tech Leads** (real architecture/benchmarks, updated AIDT HUTECH + Amethyst Medical experience, 1-click CV download right in Header, Hero, and Contact).
  3. **Dev community & product users** (interactive Morphix simulator matching `morphix.neuro.io.vn`, direct links to live site & GitHub repos, real Blur demo video).
- **Luminous Light-First Visual Craft:** Pure light studio palette (`#f8fafc` subtle grid ground, `#ffffff` cards, `#0f766e` teal accent) matching the clarity of `morphix.neuro.io.vn`, with zero heavy dark slabs.
- **Ultrawide-Friendly, Low-Scroll Density:** Fluid wide container (`max-width: 2240px`, balanced side padding `clamp(18px, 2.5vw, 48px)`) and compact 4-band vertical architecture so ultrawide monitors (1920px–2560px) never show giant empty margins or excessive vertical scrolling.
- **Install & Apply `evondevKit` + `Taste Skill`:** Install both agent skills into the repository and enforce their craft standards and multi-width browser audit.

### Non-Goals
- No dark mode toggle in this release (user explicitly requested a pure bright light style; keeping a single crisp light theme avoids maintaining half-baked dark states).
- No blog, CMS, backend database, or new server routes.
- No public pricing tables.
- No decorative section numbering (`01 / ...`, `02 / ...` explicitly rejected by user).

### Anti-Goals (Failure Conditions)
- Looking generic or "AI-made" (aurora blur blobs, rainbow text gradients, looping marquee tickers, dark obsidian boxes inside light cards).
- Giant empty side margins on ultrawide screens (the old `max-w-6xl` / `1120px` rail problem).
- Misrepresenting offline/unshipped projects as live (Blur remains a case study with video demo + GitHub, no fake live link).
- Breaking existing production integrations (Formspree, `/api/download-cv`, EN/VI symmetry check in `translations.ts`, Google AdSense verification script in `app/layout.tsx`, `public/ads.txt`).

---

## 3. Constraints

- **Framework & Stack (existing):** Next.js `16.0.8`, React `19.2.1`, TypeScript, Tailwind CSS `v4` (`@tailwindcss/postcss`), `react-icons`, `Geist` + `Geist_Mono` via `next/font/google`.
- **Preserved Features:**
  - Bilingual i18n (`app/i18n/translations.ts`, `LanguageContext.tsx`) with **English default** and **Vietnamese secondary**, maintaining strict compile-time bidirectional symmetry (`_symmetryCheckViToEn` / `_symmetryCheckEnToVi`).
  - Contact form submitting to Formspree (`https://formspree.io/f/meoylvrv`), always sending English labels for choice fields while preserving index selection across language switches.
  - CV download route (`app/api/download-cv/route.ts` serving `public/cv.pdf`).
  - Server-rendered Google AdSense `<script>` in `app/layout.tsx` (`ca-pub-7965148254310152`) and `public/ads.txt`.
  - `Blur_Demo.webm` (VP9 first) + `Blur_Demo.mp4` fallback + `blur-demo-poster.webp` via `BlurVideo.tsx`.
  - `.gitignore` must ignore `.superpowers/` so brainstorm session artifacts are never committed.
- **Local Verification Environment:** Node `v22.23.4` and `/usr/bin/microsoft-edge` are already installed on the host.
- **Verified Facts (Do Not Fabricate):**
  - **Identity:** Pham Van Sy (`neuro`), Ho Chi Minh City (GMT+7), English & Vietnamese.
  - **Education:** Graduated B.S. in Software Engineering, HUTECH; Outstanding Student 2024–2025.
  - **Experience:** Currently **AI Engineer** at **Institute of Artificial Intelligence & Digital Transformation (AIDT) — HUTECH** (*Viện Trí tuệ Nhân tạo và Chuyển đổi số (AIDT) — HUTECH*); previously **Backend Intern** at **Amethyst Medical Vietnam** (clinical management platform REST APIs).
  - **Morphix:** `https://morphix.neuro.io.vn/`, `https://github.com/NeuroDev204/morphix`, v0.1.7, Rust, GPL-3.0, Windows & Linux, 100% offline right-click context menu (Explorer, Nautilus, Dolphin, Thunar) + CLI (`morphix doctor`), 30+ formats (FFmpeg, PDFium, 7Z LZMA2), `< 15 ms` cold start, `~28 MB` RAM, `~24.1 MB` installer without Admin rights, non-destructive output beside original file, 0 byte cloud.
  - **Blur:** `https://github.com/NeuroDev204/Blur`, PhoBERT fine-tuned for Vietnamese toxic comments (YouTube/TikTok), `24 ms` avg inference, `1.48×` faster after ONNX export, `5` microservices (Spring Boot, Kafka, FastAPI ONNX, Outbox, Saga, CQRS, Redis, Keycloak SSO, Neo4j, WebRTC, Gemini assistant), 3:24 demo video.
  - **Neuro Ecommerce API:** `https://github.com/NeuroDev204/Neuro_Ecommerce_Backend`, Spring Boot, MySQL, JWT, concurrency-safe flash sales (no overselling), VNPay payments.
  - **Coral:** `https://github.com/NeuroDev204/coral`, Linux port of open-source FxSound (AGPL-3), C++, JUCE, PulseAudio passthrough backend, low-latency tuning, `.deb` packaging.
  - **Portrait Image Asset:** Crop from `/home/neuro/.gemini/antigravity-cli/brain/91f775f4-518a-4cf1-8902-e002a5ff9c76/.user_uploaded/uploaded_media_1796009064786.jpg` (`2000×1333`) using box `(756, 270, 1256, 732)` (`500×462` aspect — full upper body + intact "HUTECH Top 289 in Asia" sign, removing background crowd and bottom clutter) and save optimized WebP to `public/profile.webp`.

---

## 4. Approaches Considered

| Approach | Summary | Tradeoffs |
|---|---|---|
| **1. Install both skills + Build directly from approved mockup v7 + Taste Skill / evondevKit craft & browser audit** *(Picked)* | Install `evondevKit` and `Taste Skill` into `.agents/skills/`, implement the approved v7 light-studio design directly into Next.js components, apply `Taste Skill` anti-slop rules, and verify on Microsoft Edge across 5 widths (`390 / 768 / 1024 / 1440 / 1920px`). | Fastest path; respects all 7 rounds of visual feedback; avoids redundant wireframing while preserving Next.js/i18n/Formspree/AdSense cleanly. |
| **2. Install both skills + Re-run full `evondevKit` 2-gate wireframe flow** | Run `evondevKit` from scratch (Brief → 2–3 new localhost wireframes → build with `Taste Skill`). | Strictly follows `evondevKit` default flow, but repeats wireframing already completed across v1–v7 (+15–20 min). |
| **3. Let `Taste Skill` generate a fresh layout from scratch, then audit with `evondevKit`** | Allow `Taste Skill` automated layout dealer to choose a brand new layout/palette, then run `evondevKit` review mode. | High automated variety, but risks diverging from the bright light 4-band layout and exact Morphix widget the user approved. |

**Decision:** User selected **Approach 1**.

---

## 5. Architecture & Visual Specification

### 5.1 Design Tokens (`app/globals.css`)
- **Theme:** Light-first (`color-scheme: light`).
- **Ground:** `#f8fafc` (`--bg-soft`) with subtle `40px × 40px` hairline architectural grid (`rgba(148, 163, 184, 0.12)`).
- **Surfaces:** `#ffffff` (`--surface`), `#f1f5f9` (`--surface-2`).
- **Borders:** `#e2e8f0` (`--border`), `#cbd5e1` (`--border-strong`).
- **Ink:** `#0f172a` (`--fg`), `#475569` (`--fg-2`), `#64748b` (`--muted`).
- **Accent:** Teal `#0f766e` (`--accent`), hover `#115e59` (`--accent-hover`), soft tint `#f0fdfa` (`--accent-soft`), border `#99f6e4` (`--accent-border`).
- **Typography:** `Geist` (sans) + `Geist Mono` (mono), loaded via `next/font/google` in `app/layout.tsx`.
- **Container:** `.wrap` fluid full-width (`width: 100%; max-width: 2240px; margin: 0 auto; padding-inline: clamp(18px, 2.5vw, 48px)`).
- **Motion & Taste Skill Rules:**
  - Subtle hover micro-interactions: linked cards lift `2px`, portrait zooms `1.025` inside overflow-hidden frame, buttons press `1px` on click, subtle Coral EQ animation.
  - Zero captions under images/visuals.
  - All animations respect `@media (prefers-reduced-motion: reduce)`.
  - Remove legacy dark effects (`aurora`, `spotlight`, `marquee`, `text-gradient`).

### 5.2 Page Structure (4 Compact Bands — No Section Numbers)

1. **Sticky Header (`Navigation.tsx`)**
   - Brand: Teal `N` badge + `neuro · Pham Van Sy`.
   - Links: `Work`, `Capabilities`, `How I Work`, `Contact` (mobile drawer on `< md`).
   - Right actions: `CV.pdf` (`/api/download-cv`), `EN | VI` segmented toggle, primary teal CTA `Start a project` (`#contact`).

2. **Band 1 — Wide 3-Column Bento Hero (`Hero.tsx`)**
   - Grid: `1.35fr 0.85fr 0.8fr` on wide screens (`>= 1360px`); `1.2fr 0.8fr` on laptop (`1024px–1359px`, hiding/collapsing the middle architecture panel cleanly); single column on `< 1024px`.
   - **Left Card:** Availability pill, bold headline, concise positioning bio (AI Engineer at AIDT HUTECH + systems/native builder), 3 CTAs (`Start a project →`, `See shipped work`, `Download CV ↓`), and 3 verified benchmark metrics (`< 15 ms` Morphix · `24 ms` PhoBERT ONNX · `5 services` Blur).
   - **Center Card (wide desktop):** Compact light-surface `Live Architecture · Blur` 4-step pipeline + `Core Production Stack` pill list (Python, PyTorch, ONNX, FastAPI, Spring Boot, Kafka, Rust, Redis, Docker, Next.js, TypeScript).
   - **Right Card (Profile & Credentials — replaces separate `About` section):**
     - Full-width top cropped HUTECH portrait (`/profile.webp`, `aspect-ratio: 500/390`, `object-cover object-[center_20%]`).
     - Name (`Pham Van Sy`), role (`AI & Systems`), 2×2 credentials grid:
       - **Current Role:** AI Engineer · AIDT, HUTECH
       - **Education:** B.S. Software Engineering · HUTECH (Outstanding Student 24–25)
       - **Previous:** Backend Intern · Amethyst Medical
       - **Location & Languages:** Ho Chi Minh City (GMT+7) · EN & VI
     - Quick links: GitHub, LinkedIn, Morphix.

3. **Band 2 — Shipped Work (`Work.tsx` + new `MorphixSimulator.tsx` + `BlurVideo.tsx`)**
   - Eyebrow `Shipped Work` (no number), heading + concise subtitle.
   - **Top Row (2-col 50/50 Flagships):**
     - **Morphix Card:**
       - Bright light-teal studio stage containing a macOS-style light window with the **exact interactive right-click simulator from `morphix.neuro.io.vn`** (localized in both EN and VI via `translations.ts`):
         - 3 clickable file tabs: `Anh.png` (`hinh-anh-banner.png`, `14.8 MB · 3840 x 2160 · PNG`), `Video.mov` (`podcast-quay-man-hinh.mov`, `248.5 MB · 1080p 60fps · ProRes`), `BaoCao.docx` (`hop-dong-bao-cao.docx`, `5.4 MB · 28 pages · Microsoft Word`).
         - Selected file preview row with `Right-click` / `Chuột phải` badge.
         - `Menu Morphix` with 3 clickable conversion actions per file (9 total, matching exact output extensions, sizes, savings, and timings from `morphix.neuro.io.vn`).
         - Instant emerald completion toast (`Morphix finished instantly` / `Morphix hoàn tất tức thì` + timing badge + saved filename beside original).
       - Metadata pills (`● Live · v0.1.7`, `Rust · Windows & Linux`, `GPL-3.0`), title, description, 2 crisp highlights, inline stats (`<15 ms start`, `~28 MB RAM`, `30+ formats`), CTAs (`Visit site ↗` → `https://morphix.neuro.io.vn`, `GitHub` → `https://github.com/NeuroDev204/morphix`).
     - **Blur Card:**
       - Bright light-sky studio stage containing a matching light macOS-style window (`blur · moderation-pipeline`, `ONNX · 24 ms` pill) playing the real `BlurVideo` (`Blur_Demo.webm` / `Blur_Demo.mp4` + `blur-demo-poster.webp`) with light-styled Play/Pause toggle.
       - Metadata pills (`Case Study · 2025`, `PhoBERT · ONNX · Kafka · Spring Boot`), title, description, 2 crisp highlights, inline stats (`24 ms inference`, `1.48× ONNX`, `5 microservices`), `GitHub ↗`.
   - **Bottom Row (2-col 50/50 Secondary Projects):**
     - **Neuro Ecommerce API:** Light mini HTTP window (`ecommerce-api · Redis Lock`, colored `GET`/`POST`, highlighted `POST /flash-sale · LOCKED`) + metadata, description, `Source on GitHub ↗`.
     - **Coral:** Light mini DSP window (`Coral DSP · PulseAudio`, animated subtle teal/slate EQ bars with `60Hz–16kHz` labels) + metadata, AGPL-3 FxSound attribution, `Source on GitHub ↗`.

4. **Band 3 — Capabilities & How I Work (`Services.tsx` & `Process.tsx`, rendered side-by-side in a 2-col row)**
   - **Left Panel (`Capabilities`):** 3 compact rows (Production AI & NLP · Event-Driven Backends · End-to-End Products & Native Tools) with deliverables/summary and tech chips.
   - **Right Panel (`How I Work`):** 2×2 grid (`Scope — Written spec first`, `Cadence — Weekly working demos`, `Quality — Benchmarked & tested`, `Handover — Production ready`).

5. **Band 4 — Contact (`Contact.tsx`) + Footer (`Footer.tsx`)**
   - Wide 2-col card (`0.85fr 1.15fr`):
     - Left: Pitch welcoming freelance projects, full-time engineering roles, and open-source collaboration; direct email `phamvansy204@gmail.com`; 1-business-day response note; quick links (`Download CV ↓`, `GitHub`, `LinkedIn`).
     - Right: Formspree form (`Name`, `Email`, `What brings you here?` chips including `AI Feature`, `Backend / API`, `Full MVP`, `Full-time Role`, `Collaboration`; optional `Budget` & `Timeline` chips; `Details`; teal `Send message →` submit with loading/sent/error states).
   - Footer: `© <year> Pham Van Sy (neuro)` + GitHub, LinkedIn, Morphix, `Top ↑`.

---

## 6. Skill Installation & Verification Plan

1. **Install Skills:**
   - `npx skills add evondev/evondevKit -a antigravity` (into `.agents/skills/`)
   - `npx skills add Leonxlnx/taste-skill` (into `.agents/skills/`)
   - Add `.superpowers/` to `.gitignore`.
2. **Codebase Updates:**
   - Export cropped `public/profile.webp` from the user-uploaded photo.
   - Update `app/layout.tsx` metadata (title/description reflecting AI Engineer at AIDT HUTECH + Morphix/systems work, preserving AdSense script).
   - Update `app/globals.css`, `app/i18n/translations.ts`, `app/page.tsx`, and components (`Navigation`, `Hero`, `Work`, new `MorphixSimulator`, `BlurVideo`, `Services`, `Process`, `Contact`, `Footer`; retire standalone `About.tsx` and unused `Effects.tsx` if reveal/spotlight are no longer needed).
3. **Verification Gate:**
   - `npm run lint` and `npm run build` pass with zero errors.
   - Start local production/dev server and audit rendered screenshots + DOM layout on Microsoft Edge at `390px`, `768px`, `1024px`, `1440px`, and `1920px` (checking zero horizontal overflow, equal left/right margins, zero clipped text, both EN and VI translations, Morphix simulator interaction, Blur video playback, and Formspree form state).

---

## 7. Left to the Builder

- Exact component file decomposition (e.g., whether Capabilities + How I Work share a wrapper in `page.tsx` or stay separate components inside a grid container).
- Removing vs simplifying `Effects.tsx` (keep only `prefers-reduced-motion`-safe subtle scroll reveal if helpful, or pure CSS transitions).
- Exact English translations for the 9 Morphix simulator action labels while keeping Vietnamese labels 100% verbatim from `morphix.neuro.io.vn`.
- Responsive breakpoint fine-tuning between `720px` and `1360px` to guarantee zero overflow across all 5 audit widths.
- Updating `README.md` or keeping it untouched (untouched unless needed).
