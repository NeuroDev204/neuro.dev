# Light Studio Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign Pham Van Sy's (`neuro`) Next.js portfolio into a bright, ultrawide-friendly Light Studio 4-band layout featuring Morphix (with the exact interactive right-click simulator from `morphix.neuro.io.vn`), Blur's real demo video, updated AIDT HUTECH AI Engineer credentials, and `evondevKit` + `Taste Skill` installed and verified across 5 viewport widths.

**Architecture:** Preserve the existing Next.js 16 App Router + Tailwind CSS v4 + React 19 + TypeScript + client-side EN/VI i18n architecture (`app/i18n/translations.ts`). Replace dark-neon tokens/effects in `app/globals.css` with Light Studio tokens (`#f8fafc` subtle grid ground, `#ffffff` cards, `#0f766e` teal accent, fluid `max-width: 2240px` container), merge About into the 3-column Hero bento, extract a dedicated `MorphixSimulator` component, and verify across `390 / 768 / 1024 / 1440 / 1920px` in Microsoft Edge.

**Tech Stack:** Next.js 16.0.8, React 19.2.1, TypeScript, Tailwind CSS v4, `react-icons/lu`, `next/font/google` (`Geist`, `Geist_Mono`), Python Pillow (one-time portrait crop), Node 22.23.4 + `/usr/bin/microsoft-edge` (verification), `evondevKit`, `Taste Skill`.

**Spec:** `docs/superpowers/specs/2026-11-30-light-studio-portfolio-redesign-design.md`

## Global Constraints

- Pure Light Studio theme only (`color-scheme: light`); no dark mode toggle, no dark obsidian slabs inside cards, no aurora/spotlight/marquee/gradient-text effects.
- Zero section numbering (`01 / ...`, `02 / ...`) anywhere on the page.
- Fluid wide container `.wrap`: `width: 100%; max-width: 2240px; margin: 0 auto; padding-inline: clamp(18px, 2.5vw, 48px)` with equal left and right edges.
- Preserve EN default + VI secondary i18n with compile-time bidirectional symmetry checks in `app/i18n/translations.ts`.
- Preserve Formspree endpoint (`https://formspree.io/f/meoylvrv`), always submitting English labels for choice fields while storing selections by index so language switches keep user selection.
- Preserve `/api/download-cv` route, `public/ads.txt`, and server-rendered Google AdSense `<script>` (`ca-pub-7965148254310152`) in `app/layout.tsx`.
- Verified facts only: Graduated B.S. Software Engineering (HUTECH, Outstanding Student 2024–2025); currently AI Engineer at Institute of Artificial Intelligence & Digital Transformation (AIDT) — HUTECH; previously Backend Intern at Amethyst Medical Vietnam; Morphix v0.1.7 (`morphix.neuro.io.vn`, `NeuroDev204/morphix`, Rust, GPL-3.0, `<15 ms`, `~28 MB` RAM, `30+` formats, `~24.1 MB` installer, `0 byte` cloud); Blur (`24 ms`, `1.48×` ONNX, `5` microservices, offline — no fake live link); Neuro Ecommerce API; Coral (AGPL-3 FxSound Linux port).
- All animations must be disabled under `@media (prefers-reduced-motion: reduce)`.
- Ignore `.superpowers/` in `.gitignore`.

## Review Focus

- **Language switch inside Morphix simulator:** Switching EN ↔ VI while a non-default file (`video` or `doc`) and non-default action (index 1 or 2) are selected must keep that exact file/action selected and update all labels and toast copy cleanly without out-of-bounds errors. (Verified in Task 4 & Task 6.)
- **Ultrawide vs mobile overflow:** At `390px` (mobile) and `1920px` (wide), long file names (`podcast-quay-man-hinh.mov`), HTTP endpoints, and header controls must never cause horizontal page scroll (`document.documentElement.scrollWidth <= window.innerWidth`). (Verified in Task 6.)
- **Portrait framing across breakpoints:** The cropped HUTECH portrait (`/profile.webp`, `500×462`) must never slice off the top of Pham Van Sy's head or the "HUTECH Top 289 in Asia" sign across mobile, tablet, laptop, and ultrawide viewports. (Verified in Task 1, Task 3 & Task 6.)
- **Contact form index-to-English mapping after adding new purpose options:** Adding `Full-time Role` and `Collaboration` to `projectTypes` must preserve exact 1-to-1 index alignment between `translations.en.contact.form.projectTypes` and `translations.vi.contact.form.projectTypes` so Formspree always receives the matching English label. (Verified in Task 2 & Task 5.)
- **SSR AdSense & CV route integrity:** `app/layout.tsx` must render the AdSense `<script>` directly in `<head>` (not `next/script`) and `/api/download-cv` must still return HTTP 200 with `application/pdf`. (Verified in Task 6.)

---

## File Structure

- Modify: `.gitignore` — ignore `.superpowers/` brainstorm artifacts.
- Install (git-tracked or local agent skills): `.agents/skills/` — install `evondevKit` and `Taste Skill`.
- Modify: `public/profile.webp` — cropped high-resolution WebP portrait from the uploaded HUTECH photo.
- Modify: `app/globals.css` — Light Studio tokens, `.wrap` fluid wide container, architectural light grid ground, card/window elevation, reduced-motion rules.
- Modify: `app/layout.tsx` — updated SEO metadata for AI Engineer (AIDT HUTECH) + Morphix/systems, remove `Effects` import and `enableRevealScript`, keep AdSense `<script>`.
- Modify: `app/i18n/translations.ts` — complete symmetric EN & VI copy for all 4 bands, updated AIDT HUTECH credentials, full Morphix 3-file/9-action simulator presets, updated Contact purpose chips.
- Modify: `app/components/Navigation.tsx` — crisp light sticky header + mobile drawer.
- Modify: `app/components/Hero.tsx` — wide 3-column bento Hero (Headline+Metrics | Blur Live Architecture + Core Stack | Cropped HUTECH Portrait + 2×2 Credentials).
- Create: `app/components/MorphixSimulator.tsx` — interactive light-mode right-click file simulator matching `morphix.neuro.io.vn` (3 files, 9 actions, instant completion toast).
- Modify: `app/components/BlurVideo.tsx` — light frosted-glass Play/Pause button matching the light window chrome.
- Modify: `app/components/Work.tsx` — 2-col flagships (Morphix + Blur in light windows) + 2-col secondary cards (Neuro Ecommerce API light HTTP panel + Coral light DSP EQ panel).
- Modify: `app/components/Services.tsx` — Capabilities panel (3 compact rows with tech pills) designed to sit in the left column of Band 3.
- Modify: `app/components/Process.tsx` — How I Work panel (2×2 grid) designed to sit in the right column of Band 3.
- Modify: `app/components/Contact.tsx` — bright light 2-col Contact card with expanded purpose chips (`AI Feature`, `Backend / API`, `Full MVP`, `Full-time Role`, `Collaboration`).
- Modify: `app/components/Footer.tsx` — bright light studio footer with GitHub, LinkedIn, Morphix, Back to top.
- Modify: `app/page.tsx` — 4-band composition inside `<main className="wrap">`.
- Delete: `app/components/About.tsx` — merged into `Hero.tsx` right column.
- Delete: `app/components/Effects.tsx` — legacy dark spotlight/reveal observer removed.

---

### Task 1: Install Skills, Ignore `.superpowers/`, and Export Cropped HUTECH Portrait

**Files:**
- Modify: `.gitignore`
- Modify: `public/profile.webp`
- Commit: `docs/superpowers/specs/2026-11-30-light-studio-portfolio-redesign-design.md`, `docs/superpowers/plans/2026-11-30-light-studio-portfolio-redesign.md`

**Interfaces:**
- Consumes: `/home/neuro/.gemini/antigravity-cli/brain/91f775f4-518a-4cf1-8902-e002a5ff9c76/.user_uploaded/uploaded_media_1796009064786.jpg` (`2000×1333`).
- Produces: `public/profile.webp` (`500×462` WebP, quality 92), `.agents/skills/` containing `evondevKit` (`ui-ux`) and `Taste Skill` (`design-taste-frontend`), `.gitignore` ignoring `.superpowers/`.

- [ ] **Step 1: Add `.superpowers/` to `.gitignore`**

Append `.superpowers/` under `# misc` in `.gitignore`.

- [ ] **Step 2: Install `evondevKit` and `Taste Skill` into the project**

Run:
```bash
npx -y skills add evondev/evondevKit -a antigravity -y
npx -y skills add Leonxlnx/taste-skill -a antigravity -y
```
Verify `.agents/skills/` contains both installed skill directories (if CLI flags differ, run without `-y` or check `npx skills add --help` and confirm both skills are installed).

- [ ] **Step 3: Export cropped portrait to `public/profile.webp`**

Run Python Pillow script cropping `(756, 270, 1256, 732)` from `/home/neuro/.gemini/antigravity-cli/brain/91f775f4-518a-4cf1-8902-e002a5ff9c76/.user_uploaded/uploaded_media_1796009064786.jpg` and saving to `public/profile.webp` with `quality=92, method=6`.

- [ ] **Step 4: Verify portrait dimensions and git status**

Run:
```bash
python3 -c 'from PIL import Image; im=Image.open("public/profile.webp"); print(im.format, im.size)'
git status -sb
```
Expected: `WEBP (500, 462)` and `.superpowers/` is NOT listed as untracked.

- [ ] **Step 5: Commit setup, specs, skills, and portrait**

```bash
git add .gitignore public/profile.webp docs/superpowers/specs/2026-11-30-light-studio-portfolio-redesign-design.md docs/superpowers/plans/2026-11-30-light-studio-portfolio-redesign.md
git commit -m "chore: add light studio redesign spec, portrait asset, and ignore .superpowers"
```
*(If `.agents/skills/` is created inside the repo, decide whether to keep it gitignored or committed; prefer adding `.agents/` to `.gitignore` if it contains large third-party skill assets, or leave it clean — verify with `git status`.)*

---

### Task 2: Light Studio Design System, Layout Metadata, and Symmetric EN/VI Copy

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `app/i18n/translations.ts`

**Interfaces:**
- Consumes: `Geist` and `Geist_Mono` CSS variables (`--font-geist-sans`, `--font-geist-mono`) from `app/layout.tsx`.
- Produces:
  - CSS utility classes and tokens in `app/globals.css`: `--bg`, `--bg-soft`, `--surface`, `--surface-2`, `--border`, `--border-strong`, `--fg`, `--fg-2`, `--muted`, `--accent` (`#0f766e`), `--accent-hover` (`#115e59`), `--accent-soft` (`#f0fdfa`), `--accent-mid` (`#ccfbf1`), `--accent-border` (`#99f6e4`), `.wrap`, `.eq-bar`.
  - Typed `translations` object in `app/i18n/translations.ts` exporting `translations`, `Language`, `Translations` with strict compile-time symmetry (`_symmetryCheckViToEn`, `_symmetryCheckEnToVi`). Exact keys:
    - `nav`: `{ work, capabilities, process, contact, cv, cta, menu, openMenu, closeMenu, language, primary }`
    - `hero`: `{ badge, title, description, primaryCta, secondaryCta, cvCta, metrics: { value, label }[], architecture: { eyebrow, steps: { title, detail, tag, highlight }[] }, stackLabel, profile: { name, role, photoAlt, credentials: { label, value }[], github, linkedin, morphix } }`
    - `work`: `{ eyebrow, title, subtitle, visitSite, source, morphix: { badges: string[], title, description, highlights: string[], stats: { value, label }[], simulator: { windowTitle, selectLabel, selectHint, rightClickBadge, menuTitle, menuHint, doneTitle, savedPrefix, savedSuffix, files: { key: "image" | "video" | "doc", tabLabel, ico, base, name, meta, dotColor, actions: { label, ext, size, saving, ms }[] }[] } }, blur: { windowTitle, latencyBadge, badges: string[], title, description, highlights: string[], stats: { value, label }[], pauseVideo, playVideo, durationLabel }, ecommerce: { windowTitle, statusBadge, badges: string[], title, description }, coral: { windowTitle, statusBadge, badges: string[], title, description } }`
    - `services`: `{ eyebrow, title, items: { title, description, stack: string[] }[] }`
    - `process`: `{ eyebrow, title, steps: { tag, title, description }[] }`
    - `contact`: `{ eyebrow, title, description, emailLabel, cvCta, form: { name, namePlaceholder, email, emailPlaceholder, projectType, projectTypes: string[], budgetAndTimeline, optionalLabel, budgets: string[], timelines: string[], message, messagePlaceholder, submit, sending, sent, errorLead } }`
    - `footer`: `{ backToTop }`

- [ ] **Step 1: Rewrite `app/globals.css` with Light Studio tokens and `.wrap`**

Define `:root` light tokens (`color-scheme: light`), `@theme inline` Tailwind v4 color/font mappings, subtle `40px × 40px` light grid background on `body`, `.wrap` (`width: 100%; max-width: 2240px; margin: 0 auto; padding-inline: clamp(18px, 2.5vw, 48px)`), `.eq-bar` animation, and `@media (prefers-reduced-motion: reduce)` disabling smooth scroll and animations. Remove legacy dark tokens, `.aurora`, `.spotlight`, `.marquee`, `.fade-up`, `html.js [data-reveal]`, and `.text-gradient`.

- [ ] **Step 2: Update `app/layout.tsx` metadata and remove `Effects` / `enableRevealScript`**

Update `title` to `"Pham Van Sy (neuro) — AI & Systems Engineer"` and `description` to reflect AI Engineer at AIDT HUTECH, fine-tuned Vietnamese NLP, distributed backends, and Morphix offline Rust desktop tools. Keep `metadataBase`, `icons`, `openGraph`, `twitter`, `robots`, `Geist` + `Geist_Mono`, `<Providers>`, and the exact server-rendered Google AdSense `<script>` (`ca-pub-7965148254310152`). Remove `Effects` import and `enableRevealScript`.

- [ ] **Step 3: Update `app/i18n/translations.ts` with symmetric EN & VI copy**

Populate all keys listed in **Interfaces** above for both `en` and `vi`:
- Credentials: Current Role = `AI Engineer · AIDT, HUTECH` (`AI Engineer · Viện AIDT, HUTECH`); Education = `B.S. Software Engineering · HUTECH (Outstanding Student 24–25)` (`Cử nhân Kỹ thuật Phần mềm · HUTECH (SV Tiêu biểu 24–25)`); Previous = `Backend Intern · Amethyst Medical` (`Thực tập sinh Backend · Amethyst Medical`); Location = `Ho Chi Minh City · GMT+7` (`TP. Hồ Chí Minh · GMT+7`).
- Morphix simulator: verbatim Vietnamese copy from `morphix.neuro.io.vn` for `vi`, and accurate, concise English equivalents for `en`, keeping exact file names, sizes, extensions, and timings (`18ms`, `32ms`, `14ms`, `142ms`, `1.1s`, `380ms`, `11ms`, `9ms`, `29ms`).
- Contact `projectTypes`: 5 aligned entries (`["AI Feature", "Backend / API", "Full MVP", "Full-time Role", "Collaboration"]` in EN; `["Tính năng AI", "Backend / API", "MVP trọn gói", "Tuyển dụng / Full-time", "Hợp tác"]` in VI).

- [ ] **Step 4: Run TypeScript type check**

Run: `npx tsc --noEmit`
Expected: Existing components may report errors for removed translation keys until Tasks 3–5 complete; confirm `app/i18n/translations.ts` itself has zero symmetry errors (`_symmetryCheckViToEn` and `_symmetryCheckEnToVi` pass).

- [ ] **Step 5: Commit design tokens, layout, and translations**

```bash
git add app/globals.css app/layout.tsx app/i18n/translations.ts
git commit -m "feat: add Light Studio design tokens, AIDT metadata, and symmetric EN/VI copy"
```

---

### Task 3: Light Sticky Navigation and Wide 3-Column Bento Hero (Replacing `About.tsx`)

**Files:**
- Modify: `app/components/Navigation.tsx`
- Modify: `app/components/Hero.tsx`
- Delete: `app/components/About.tsx`
- Delete: `app/components/Effects.tsx`

**Interfaces:**
- Consumes: `useLanguage()` returning `{ t, language, setLanguage }` from `app/i18n` (`t.nav`, `t.hero`); `/profile.webp` (`500×462`), `/api/download-cv`.
- Produces: Default exports `Navigation` and `Hero` ready for `app/page.tsx`.

- [ ] **Step 1: Rebuild `app/components/Navigation.tsx` in Light Studio style**

Sticky translucent white bar (`bg-surface/88 backdrop-blur-md border-b border-border`), `.wrap` container, teal `N` mark + `neuro · Pham Van Sy`, desktop nav links (`#work`, `#capabilities`, `#process`, `#contact`), right actions (`CV.pdf` link to `/api/download-cv`, `EN | VI` segmented control, teal primary `Start a project` CTA, mobile menu button + light slide-down drawer closing on Esc / scrim / link click).

- [ ] **Step 2: Rebuild `app/components/Hero.tsx` as wide 3-column bento**

Implement `grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] 2xl:grid-cols-[1.35fr_0.85fr_0.8fr]` (with center column `hidden 2xl:flex` so laptop stays clean 2-col and ultrawide fills cleanly as 3-col):
- **Left Card:** Soft white-to-teal-tint gradient, status pill, `<h1>`, lead paragraph, 3 CTAs (`#contact`, `#work`, `/api/download-cv`), 3 metrics (`< 15 ms`, `24 ms`, `5 services`).
- **Center Card (wide desktop):** `t.hero.architecture.eyebrow`, 4-step light Blur pipeline list (highlighting the `24 ms` PhoBERT ONNX row in teal soft tint), and `Core Production Stack` pills (`Python`, `PyTorch`, `ONNX`, `FastAPI`, `Spring Boot`, `Kafka`, `Rust`, `Redis`, `Docker`, `Next.js`, `TypeScript`).
- **Right Card:** Full-width `next/image` `/profile.webp` (`width={500} height={462}`, `priority`, `aspect-[500/390] object-cover object-[center_20%]` with subtle `group-hover:scale-[1.025]`), name & role header, 2×2 credentials grid from `t.hero.profile.credentials`, and GitHub / LinkedIn / Morphix pill links.

- [ ] **Step 3: Remove retired `app/components/About.tsx` and `app/components/Effects.tsx`**

Delete both unused files so no dead code remains.

- [ ] **Step 4: Commit Navigation and Hero**

```bash
git add app/components/Navigation.tsx app/components/Hero.tsx
git rm app/components/About.tsx app/components/Effects.tsx
git commit -m "feat: rebuild Navigation and wide 3-column Hero bento with AIDT credentials"
```

---

### Task 4: Morphix Interactive Simulator, Light `BlurVideo`, and Shipped Work Band

**Files:**
- Create: `app/components/MorphixSimulator.tsx`
- Modify: `app/components/BlurVideo.tsx`
- Modify: `app/components/Work.tsx`

**Interfaces:**
- Consumes: `t.work` from `useLanguage()`; `/Blur_Demo.webm`, `/Blur_Demo.mp4`, `/blur-demo-poster.webp`.
- Produces:
  - `MorphixSimulator()` client component reading `t.work.morphix.simulator`, storing `activeFileIndex: number` (`0..2`) and `activeActionIndex: number` (`0..2`) by index so switching EN ↔ VI preserves exact selection.
  - Updated `BlurVideo({ sources, poster, pauseLabel, playLabel, durationLabel })` with bright frosted-white control pill (`Pause · 3:24` / `Play · 3:24`).
  - Rebuilt `Work()` component rendering the 2-col 50/50 flagships (**Morphix** + **Blur**) and 2-col secondary cards (**Neuro Ecommerce API** + **Coral**).

- [ ] **Step 1: Create `app/components/MorphixSimulator.tsx`**

Build the bright light macOS window (`r/y/g` dots, `simulator.windowTitle`, `v0.1.7` pill) containing:
1. 3 clickable file tabs (`Anh.png`, `Video.mov`, `BaoCao.docx`) with colored square dots; clicking switches `activeFileIndex` and resets `activeActionIndex` to `0`.
2. Selected file preview card showing file type badge (`PNG` / `MOV` / `DOC`), filename, metadata, and `Right-click` / `Chuột phải` pill.
3. `Menu Morphix` white elevated panel with teal `M` badge and 3 clickable task buttons (`⚡` on active, `›` on inactive, `→` on right).
4. Emerald completion toast (`#ecfdf5` bg, `#6ee7b7` border) showing `doneTitle`, timing pill (`18ms`, etc.), and `savedPrefix` + **`base + ext`** + `(size) saving` + `savedSuffix`.

- [ ] **Step 2: Update `app/components/BlurVideo.tsx` for light window chrome**

Add optional `durationLabel?: string` prop. Style the Play/Pause button as a crisp light frosted pill (`bg-white/92 text-fg border border-slate-900/12 shadow-sm hover:bg-white`) displaying icon + concise state/duration while keeping `aria-label`, IntersectionObserver autoplay, `prefers-reduced-motion` respect, VP9-first `<source>` order, and unplayable fallback intact.

- [ ] **Step 3: Rebuild `app/components/Work.tsx`**

Render:
- Header (`Shipped Work` eyebrow, `<h2>`, right-aligned subtitle, zero section numbers).
- Top 2-col grid (`grid-cols-1 xl:grid-cols-2 gap-4.5`):
  - **Morphix Flagship Card:** Light-teal gradient stage wrapping `<MorphixSimulator />`, followed by badges, title, description, 2 check highlights, footer with inline stats (`<15 ms`, `~28 MB`, `30+`) and CTAs (`Visit site ↗` → `https://morphix.neuro.io.vn`, `GitHub` → `https://github.com/NeuroDev204/morphix`).
  - **Blur Flagship Card:** Light-sky gradient stage wrapping a matching light macOS window (`blur · moderation-pipeline`, `ONNX · 24 ms` pill) + `<BlurVideo />`, followed by badges, title, description, 2 check highlights, footer with inline stats (`24 ms`, `1.48×`, `5`) and `GitHub ↗`.
- Bottom 2-col grid (`grid-cols-1 xl:grid-cols-2 gap-4.5`):
  - **Neuro Ecommerce API Card:** Light mini HTTP window (`ecommerce-api · Redis Lock`, colored `GET`/`POST`, teal-highlighted `POST /flash-sale · LOCKED`) + badges, title, description, `Source on GitHub ↗`.
  - **Coral Card:** Light mini DSP window (`Coral DSP · PulseAudio`, 9 animated `.eq-bar` bars with `60Hz · 250Hz · 1kHz · 4kHz · 16kHz` axis) + badges, title, description, `Source on GitHub ↗`.

- [ ] **Step 4: Commit MorphixSimulator, BlurVideo, and Work**

```bash
git add app/components/MorphixSimulator.tsx app/components/BlurVideo.tsx app/components/Work.tsx
git commit -m "feat: add Morphix interactive simulator and rebuild Shipped Work in Light Studio style"
```

---

### Task 5: Capabilities, Process, Contact, Footer, and 4-Band Page Composition

**Files:**
- Modify: `app/components/Services.tsx`
- Modify: `app/components/Process.tsx`
- Modify: `app/components/Contact.tsx`
- Modify: `app/components/Footer.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `useLanguage()` (`t.services`, `t.process`, `t.contact`, `t.footer`), `translations.en.contact.form` for English Formspree payload mapping.
- Produces: Complete 4-band `Home()` in `app/page.tsx` with zero TypeScript errors.

- [ ] **Step 1: Update `app/components/Services.tsx` and `app/components/Process.tsx`**

- `Services.tsx`: Render as a white rounded card (`id="capabilities"`) containing the `Capabilities` eyebrow, `<h2>`, and 3 compact rows (`Production AI & NLP`, `Event-Driven Backends`, `End-to-End Products & Native Tools`) with stack pills on the right.
- `Process.tsx`: Render as a white rounded card (`id="process"`) containing the `How I Work` eyebrow, `<h2>`, and a 2×2 grid of soft-ground step cards (`Scope`, `Cadence`, `Quality`, `Handover`).

- [ ] **Step 2: Update `app/components/Contact.tsx` and `app/components/Footer.tsx`**

- `Contact.tsx`: Wide 2-col white card (`lg:grid-cols-[0.85fr_1.15fr]`). Left column: subtle white-to-teal-tint gradient, `Contact` eyebrow, `<h2>`, description, direct email `phamvansy204@gmail.com`, and quick links (`Download CV ↓`, `GitHub ↗`, `LinkedIn ↗`). Right column: light-styled Formspree form (`https://formspree.io/f/meoylvrv`) with `Name`, `Email`, 5 purpose chips (`AI Feature`, `Backend / API`, `Full MVP`, `Full-time Role`, `Collaboration`), optional `Budget` & `Timeline` chips, `Details` textarea, loading/sent/error banners, and teal submit button. Keep index-based state and English Formspree payload mapping.
- `Footer.tsx`: Light white bar with top border, `.wrap` container, `© {year} Pham Van Sy (neuro)`, and GitHub / LinkedIn / Morphix / `Top ↑` links.

- [ ] **Step 3: Compose 4 compact bands in `app/page.tsx`**

Render:
1. `<Navigation />`
2. `<main id="top" className="wrap">`
   - `<Hero />` (Band 1)
   - `<Work />` (Band 2)
   - `<section className="py-7"><div className="grid gap-4.5 xl:grid-cols-[1.05fr_0.95fr]"><Services /><Process /></div></section>` (Band 3)
   - `<Contact />` (Band 4)
3. `<Footer />`

- [ ] **Step 4: Run TypeScript check, ESLint, and production build**

Run:
```bash
npx tsc --noEmit && npm run lint && npm run build
```
Expected: All three commands exit `0` with zero errors.

- [ ] **Step 5: Commit remaining components and page composition**

```bash
git add app/components/Services.tsx app/components/Process.tsx app/components/Contact.tsx app/components/Footer.tsx app/page.tsx
git commit -m "feat: complete Light Studio Capabilities, Process, Contact, Footer, and 4-band layout"
```

---

### Task 6: 5-Width Microsoft Edge Visual & Functional Verification Gate (`Taste Skill` + `evondevKit`)

**Files:**
- Modify (only if audit uncovers layout/overflow/contrast defects): affected files in `app/`

**Interfaces:**
- Consumes: Production build from Task 5, `/usr/bin/microsoft-edge`, Node 22.23.4.
- Produces: Verified zero-defect build across `390`, `768`, `1024`, `1440`, and `1920px` viewports, with fresh command evidence.

- [ ] **Step 1: Start production server and verify SSR HTML + CV route**

Start `npm run start -- -p 3005` in background, then check:
```bash
curl -s http://localhost:3005 | grep -q 'ca-pub-7965148254310152' && echo "ADSENSE_OK"
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" http://localhost:3005/api/download-cv
```
Expected: `ADSENSE_OK` and `200 application/pdf`.

- [ ] **Step 2: Audit rendered page in Microsoft Edge across 5 widths (`390`, `768`, `1024`, `1440`, `1920`)**

Run a Node verification script (or Edge headless / CDP check) against `http://localhost:3005` verifying at every width:
- Zero console errors and zero broken images (`img.complete && img.naturalWidth > 0` for `/profile.webp`).
- Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
- Equal left and right content margins (`Math.abs(leftEdge - rightEdge) <= 2`).
- Morphix simulator interaction: clicking `Video.mov` tab and action 2 updates the toast filename to `podcast-quay-man-hinh.mp4`; toggling `EN` → `VI` preserves the selected file/action and renders Vietnamese labels.
- Blur video `<video>` element mounts with `Blur_Demo.webm` source and visible Play/Pause button.
- Contact form renders all 5 purpose chips (`AI Feature` .. `Collaboration`).

- [ ] **Step 3: Fix any defects found, re-run `npm run lint && npm run build`, and stop local server**

If any width or check fails, fix cleanly, re-verify until all 5 widths pass with 0 broken issues, stop the temporary `next start` server, and commit any fixes.

- [ ] **Step 4: Final clean git status check**

Run: `git status -sb`
Expected: Clean working tree (no untracked `.superpowers/` or temporary screenshots).
