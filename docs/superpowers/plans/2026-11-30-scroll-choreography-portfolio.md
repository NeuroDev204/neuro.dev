# Full-Bleed Scroll Choreography Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Pham Van Sy's (`neuro`) portfolio into an edge-to-edge, full-viewport scroll choreography with rich `motion` (`framer-motion` v14) + CSS ambient animations across 6 story beats (Intro, Morphix, Blur, Systems, Capabilities & Process, Contact) plus a responsive vertical fallback for mobile, short viewports, and reduced-motion users.

**Architecture:** Install `motion` (`^14.14.0`) and wrap the Next.js 16 App Router tree in `<MotionConfig reducedMotion="user">`. Drive the desktop (`min-width: 1024px && min-height: 720px`) `540vh` scroll runway inside a dedicated `ScrollStage` orchestrator using `useScroll` + `useSpring` + `useTransform` to synchronize ambient grid/ring parallax, per-beat atmospheric radial washes, header progress bar, `layoutId` active nav pill, and multi-directional beat entrances/exits — while keeping all beats focusable (`onFocusCapture` auto-scroll) and seamlessly falling back to stacked `whileInView` bands on smaller/short screens.

**Tech Stack:** Next.js 16.0.8, React 19.2.1, TypeScript 5, Tailwind CSS v4, `motion` (`^14.14.0`), `react-icons/lu`, `Geist` + `Geist_Mono`, Microsoft Edge CDP verification.

**Spec:** `docs/superpowers/specs/2026-11-30-scroll-choreography-portfolio-design.md`

## Global Constraints

- Warm editorial light theme (`#faf8f5` base, `#ffffff` elevated surfaces, `#f3efe9` sunk, `#140f0c` ink, `#0f766e` teal accent); zero dark mode toggle, zero `"Step 1 / 6"` labels, zero giant single outer card framing the whole viewport.
- Desktop scroll choreography active when `width >= 1024px && height >= 720px && !prefersReducedMotion`; below either threshold (or when reduced motion is enabled), render all 6 beats sequentially in a vertical scroll flow with `whileInView` reveals.
- Keep all beats focusable (NO `inert` on beats); `onFocusCapture` on beat containers scrolls the runway so Tab navigation brings off-screen beats into view.
- Preserve strict compile-time bidirectional EN ↔ VI symmetry (`DeepWiden` + `AssertExact`) in `app/i18n/translations.ts`, English default + Vietnamese secondary.
- Preserve Formspree endpoint (`https://formspree.io/f/meoylvrv`), English label payload mapping, `/api/download-cv`, `public/ads.txt`, and server-rendered Google AdSense `<script>` (`ca-pub-7965148254310152`) in `app/layout.tsx`.
- Preserve `public/profile.webp` (`1000×934` bilateral-deblocked original) and all 4 real project logos (`public/logos/morphix.svg`, `public/blur.webp`, `public/ecommerce.jpg`, `public/logos/coral.svg`).
- Verified facts only (Graduated B.S. Software Engineering HUTECH Outstanding Student 24–25; AI Engineer at AIDT HUTECH; Backend Intern Amethyst Medical Vietnam; Morphix v0.1.7; Blur; Neuro Ecommerce API; Coral).

## Review Focus

- **Sticky vs Vertical Fallback Transition & Short Laptops (`1440×620`, `768×1024`, `390×844`):** Switching across `< 1024px` width or `< 720px` height must switch cleanly to stacked vertical flow with zero clipped Contact form inputs, zero clipped Morphix simulator buttons, and zero hydration mismatch on initial SSR paint. (Verified in Task 5 & Task 6.)
- **Header Nav Jump & `onFocusCapture` Scroll Offset:** Clicking any of the 6 nav buttons (`Intro..Contact`), clicking bottom progress dots, or pressing `Tab` into a beat's button/input must scroll `#runway` to a deterministic offset that activates that exact beat (`activeBeat === index`), not the adjacent beat. (Verified in Task 3 & Task 6.)
- **EN ↔ VI Symmetry & Morphix Simulator State Across Beat Transitions:** Switching EN ↔ VI while `MorphixBeat` (`Video.mov` + action 2) is active and scrolling away/back must preserve `activeFileIndex` and `activeActionIndex` with zero out-of-bounds or reset bugs. (Verified in Task 2, Task 4 & Task 6.)
- **Contact Form Submission & 5 Purpose Chips Inside `ContactBeat`:** All 5 purpose chips (`AI Feature`, `Backend / API`, `Full MVP`, `Full-time Role`, `Collaboration`), optional `Budget` & `Timeline` chips, `Details`, `Send message`, and direct email link must remain 100% visible and clickable at `1024×720`, `1440×900`, `1920×1080`, and `390×844`. (Verified in Task 5 & Task 6.)
- **SSR AdSense & `/api/download-cv` Integrity:** `app/layout.tsx` must continue rendering AdSense directly in `<head>` and `/api/download-cv` must return `200 application/pdf`. (Verified in Task 6.)

---

## File Structure

- Modify: `package.json`, `package-lock.json` — add `motion` (`^14.14.0`).
- Modify: `app/providers.tsx` — wrap children in `<MotionConfig reducedMotion="user">` alongside `<LanguageProvider>`.
- Modify: `app/globals.css` — warm editorial `#faf8f5` palette tokens, full-bleed ambient architectural grid & concentric ring layers, `.pipeline-packet`, `.eq-bar`, `.ping-dot`, reduced-motion rules.
- Modify: `app/i18n/translations.ts` — add beat labels for 6-beat navigation (`Intro`, `Morphix`, `Blur`, `Systems`, `Capabilities`, `Contact`), `Systems` kicker/headline/description, `hero.exploreCta`, keeping `DeepWiden` + `AssertExact` strict symmetry.
- Modify: `app/components/Navigation.tsx` — floating edge-to-edge translucent bar with `motion.div` `scaleX` scroll progress hairline, 6 beat nav buttons with `motion.span layoutId="nav-pill"`, `CV.pdf`, `EN | VI`, `Start a project`, and mobile drawer.
- Create: `app/components/ScrollStage.tsx` — client scroll choreography orchestrator (`540vh` desktop runway + sticky stage, media/reduced-motion matchMedia hook, `useScroll` + `useSpring` + `useTransform` ambient parallax, `jumpToBeat(index)` helper, `onFocusCapture` sync, and 6-dot floating bottom indicator).
- Modify: `app/components/MorphixSimulator.tsx` — upgrade with `motion.span layoutId="morphix-active-action"` spring pill highlight and animated completion toast transition (`AnimatePresence` / `motion.div`).
- Modify: `app/components/BlurVideo.tsx` — keep light frosted Play/Pause button and `flex-1` responsive fill cleanly inside `BlurBeat`.
- Create: `app/components/beats/HeroBeat.tsx` — Beat 0 (positioning, AIDT HUTECH intro, CTAs, 3 metrics, Core Production Stack chips, floating HUTECH portrait + floating credential badge + quick links).
- Create: `app/components/beats/MorphixBeat.tsx` — Beat 1 (Morphix SVG logo, `Live · v0.1.7`, description, highlights, metrics, CTAs + floating `<MorphixSimulator />`).
- Create: `app/components/beats/BlurBeat.tsx` — Beat 2 (`blur.webp` logo, headline, description, animated 4-step Kafka/ONNX pipeline with traveling `.pipeline-packet`, stats, `Source ↗` + floating `<BlurVideo />` macOS window).
- Create: `app/components/beats/SystemsBeat.tsx` — Beat 3 (`Systems` kicker/title/description + twin staggered floating cards for `Neuro Ecommerce API` with `ecommerce.jpg` and `Coral` with `coral.svg` + animated `.eq-bar` equalizer).
- Create: `app/components/beats/CapabilitiesBeat.tsx` — Beat 4 (3 `Capabilities` rows with full descriptions + stack pills on left; 2×2 `How I Work` process cards with full descriptions on right).
- Create: `app/components/beats/ContactBeat.tsx` — Beat 5 (Contact pitch, direct email, `Download CV ↓`, GitHub/LinkedIn + floating Formspree Contact form).
- Modify: `app/components/Footer.tsx` — warm-light footer matching `#faf8f5` / `#ffffff` palette placed cleanly below `#runway`.
- Modify: `app/page.tsx` — compose `<ScrollStage />` (housing `Navigation` + the 6 beats cleanly via shared beat state or context) + `<Footer />`.
- Delete (once replaced by beats): `app/components/Hero.tsx`, `app/components/Work.tsx`, `app/components/Services.tsx`, `app/components/Process.tsx`, `app/components/Contact.tsx`.

---

### Task 1: Install `motion`, Configure `<MotionConfig>`, Warm Editorial Tokens, and Translations

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `app/providers.tsx`
- Modify: `app/globals.css`
- Modify: `app/i18n/translations.ts`

**Interfaces:**
- Consumes: Existing `LanguageProvider` in `app/i18n`.
- Produces:
  - `motion` package installed in `package.json`.
  - `Providers` wrapping children with `<MotionConfig reducedMotion="user"><LanguageProvider>{children}</LanguageProvider></MotionConfig>`.
  - CSS classes in `app/globals.css`: `.ambient-grid`, `.ambient-rings`, `.eq-bar`, `.pipeline-packet`, `.ping-dot`, `.floating-bob`.
  - Updated `translations` in `app/i18n/translations.ts` adding `nav.beats` (`readonly string[]` of 6 beat labels: `["Intro", "Morphix", "Blur", "Systems", "Capabilities", "Contact"]` / `["Giới thiệu", "Morphix", "Blur", "Hệ thống", "Năng lực", "Liên hệ"]`) and `work.systems` (`{ eyebrow, title, description }`), checked by `AssertExact<typeof translations.en, typeof translations.vi>`.

- [ ] **Step 1: Install `motion` package**

Run: `npm install motion`
Expected: `motion` (`^14.14.0` or latest `14.x`) added to `package.json` dependencies without peer dependency errors.

- [ ] **Step 2: Update `app/providers.tsx` with `<MotionConfig reducedMotion="user">`**

Import `MotionConfig` from `"motion/react"` and wrap `<LanguageProvider>{children}</LanguageProvider>`.

- [ ] **Step 3: Update `app/globals.css` with Warm Editorial Light tokens and ambient motion keyframes**

Define `:root` warm editorial tokens (`--bg: #faf8f5`, `--surface: #ffffff`, `--sunk: #f3efe9`, `--line: rgb(20 15 12 / 0.09)`, `--line-strong: rgb(20 15 12 / 0.16)`, `--fg: #140f0c`, `--fg-2: #4a423d`, `--muted: #786e67`, `--accent: #0f766e`, `--accent-hot: #14b8a6`, `--accent-soft: #f0fdfa`, `--accent-border: #99f6e4`). Add `.ambient-grid` (`56px × 56px` hairline grid), `.ambient-rings` (TasteSkill-style concentric subtle circles), `.ping-dot::after`, `.pipeline-packet`, `.eq-bar`, `.floating-bob` (`6s ease-in-out infinite`), and disable all animations + smooth scroll inside `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 4: Update `app/i18n/translations.ts` keeping `AssertExact` strict symmetry**

Add `nav.beats` (6 labels for Intro, Morphix, Blur, Systems, Capabilities, Contact) and `work.systems` (`{ eyebrow, title, description }`) to both `en` and `vi`. Verify `npx tsc --noEmit 2>&1 | grep "translations\.ts"` prints nothing (and `AssertExact` stays intact).

- [ ] **Step 5: Commit Task 1**

```bash
git add package.json package-lock.json app/providers.tsx app/globals.css app/i18n/translations.ts
git commit -m "feat: install motion, add warm editorial ambient tokens, and expand beat i18n copy"
```

---

### Task 2: `Navigation` (with `layoutId` Active Pill & Scroll Progress Bar) and `ScrollStage` Orchestrator

**Files:**
- Modify: `app/components/Navigation.tsx`
- Create: `app/components/ScrollStage.tsx`
- Modify: `app/components/Footer.tsx`

**Interfaces:**
- Produces:
  - `Navigation({ activeBeat, scrollProgress, onSelectBeat }: NavigationProps)` where `activeBeat: number`, `scrollProgress: MotionValue<number> | number`, `onSelectBeat: (index: number) => void`.
  - `ScrollStage({ beats }: { beats: { id: string; toneClass: string; render: (isActive: boolean, isDesktopStage: boolean) => ReactNode }[] })` exporting `useScrollStage()` or passing `activeBeat`, `scrollProgress`, `jumpToBeat` directly to `<Navigation />`.
  - Updated `Footer` styled cleanly on `#ffffff` / `#faf8f5` below `#runway`.

- [ ] **Step 1: Update `app/components/Navigation.tsx`**

Accept `{ activeBeat, scrollProgress, onSelectBeat }`:
- Top bar (`fixed top-0 inset-x-0 z-50 border-b border-line bg-[#faf8f5]/82 backdrop-blur-md`).
- Center `hidden md:flex items-center gap-0.5 lg:gap-1` rendering `t.nav.beats` buttons; the active beat renders `<motion.span layoutId="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 -z-10 rounded-full bg-surface shadow-xs border border-line" />`.
- Bottom hairline `<motion.div style={{ scaleX: scrollProgress }} className="h-[2px] w-full origin-left bg-accent" />` when `MotionValue` is provided (or static `w-full` in fallback).
- Keep `CV.pdf`, `EN | VI` switch, `Start a project` CTA (`onClick={() => onSelectBeat(5)}`), and `md:hidden` mobile drawer (calling `onSelectBeat(index)` + closing drawer).
- Ensure `whitespace-nowrap` and compact `md:` padding (`px-2 lg:px-3`) so `768px` in EN and VI has zero horizontal overflow.

- [ ] **Step 2: Create `app/components/ScrollStage.tsx`**

Implement:
- `useEffect` media listener checking `(min-width: 1024px) and (min-height: 720px)` and `(prefers-reduced-motion: reduce)` — defaulting safely on SSR to vertical stacked render and switching smoothly on client mount without hydration warnings.
- Inside desktop choreography mode:
  - `runwayRef` (`h-[540vh] relative`) + sticky `<div className="sticky top-0 h-dvh w-full overflow-hidden">`.
  - `useScroll({ target: runwayRef, offset: ["start start", "end end"] })` + `smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.5 })`.
  - `useMotionValueEvent(scrollYProgress, "change", (v) => setActiveBeat(Math.min(beats.length - 1, Math.max(0, Math.floor(v * (beats.length - 0.001))))))`.
  - `bgOffset = useTransform(smoothProgress, [0, 1], [0, -100])` applied to `<motion.div style={{ y: bgOffset }} className="ambient-grid ..." />` + slow-rotating/translating `.ambient-rings`.
  - `jumpToBeat(index)`: computes exact scroll target `runwayTop + (index / (beats.length - 1)) * maxRunwayScroll` (with tiny `+4px` nudge when `index > 0` so `floor(v * 5.999)` lands squarely inside beat `index`) and calls `window.scrollTo({ top, behavior: "smooth" })`.
  - Render each beat inside a `<motion.div>` positioned `absolute inset-0 pt-16 flex items-center` (`pointer-events-auto` when `isActive`, `pointer-events-none` when inactive, NO `inert`, and `onFocusCapture={() => { if (index !== activeBeat) jumpToBeat(index); }}`). Animate `opacity`, `y` (`+32` future, `0` active, `-32` past), and `scale` (`0.985` inactive, `1` active).
  - Bottom floating 6-dot progress indicator (`hidden lg:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-40`) with `layoutId` active dot pill + downward scroll prompt on `activeBeat === 0`.
- Inside vertical fallback mode:
  - Render each beat in `<section id={beat.id} className="py-12 sm:py-16 border-b border-line/60 last:border-b-0">` with `motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }}` (respecting `MotionConfig reducedMotion="user"`).
  - `jumpToBeat(index)` calls `document.getElementById(beats[index].id)?.scrollIntoView({ behavior: "smooth" })`.

- [ ] **Step 3: Update `app/components/Footer.tsx`**

Style cleanly on `bg-surface border-t border-line`, keeping GitHub, LinkedIn, Morphix, and `Top ↑` button (`onClick` scrolling `window.scrollTo({ top: 0, behavior: "smooth" })`).

- [ ] **Step 4: Commit Task 2**

```bash
git add app/components/Navigation.tsx app/components/ScrollStage.tsx app/components/Footer.tsx
git commit -m "feat: add Navigation with layoutId pill, ScrollStage 540vh runway, and Footer"
```

---

### Task 3: Upgrade `MorphixSimulator` & `BlurVideo` Motion and Build Beats 0–2 (`HeroBeat`, `MorphixBeat`, `BlurBeat`)

**Files:**
- Modify: `app/components/MorphixSimulator.tsx`
- Modify: `app/components/BlurVideo.tsx`
- Create: `app/components/beats/HeroBeat.tsx`
- Create: `app/components/beats/MorphixBeat.tsx`
- Create: `app/components/beats/BlurBeat.tsx`

**Interfaces:**
- Consumes: `useLanguage()`, `/profile.webp`, `/logos/morphix.svg`, `/blur.webp`, `/Blur_Demo.webm`, `/Blur_Demo.mp4`, `/blur-demo-poster.webp`.
- Produces:
  - Upgraded `MorphixSimulator` with `motion.span layoutId="morphix-active-action"` spring background on selected menu task and `motion.div` spring pop on the emerald completion toast when `activeFileIndex`/`activeActionIndex` changes.
  - `HeroBeat({ isActive, onExploreWork }: { isActive: boolean; onExploreWork: () => void })`.
  - `MorphixBeat({ isActive }: { isActive: boolean })`.
  - `BlurBeat({ isActive }: { isActive: boolean })`.

- [ ] **Step 1: Enhance `app/components/MorphixSimulator.tsx` with `motion` spring transitions**

Add `motion.span layoutId="morphix-active-action"` inside the active task button (`relative overflow-hidden`) and animate the completion toast (`key={`${activeFileIndex}-${activeActionIndex}`}` on `<motion.div initial={{ opacity: 0.5, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>`) while keeping `activeFileIndex` and `activeActionIndex` preserved on EN ↔ VI toggle.

- [ ] **Step 2: Ensure `app/components/BlurVideo.tsx` stays clean inside `BlurBeat`**

Use `aspect-video w-full flex-1 min-h-[260px]` inside the macOS window frame and pause automatically when off-screen or reduced-motion.

- [ ] **Step 3: Create `app/components/beats/HeroBeat.tsx` (Beat 0)**

Spread directly on the warm-cream canvas (no outer big card):
- Left (`motion.div` staggered left entrance): pulsing availability pill (`ping-dot`), `<h1>`, AIDT HUTECH intro copy, `Explore work ↓` (`onClick={onExploreWork}`) + `Download CV ↓` pills, 3 metrics (`< 15 ms`, `24 ms`, `5 services`), and `Core Production Stack` pills.
- Right (`motion.div` staggered right entrance): Floating `/profile.webp` (`1000×934`, `rounded-3xl`, `shadow-[0_32px_64px_-26px_rgb(20_15_12/0.35)]`) + `.floating-bob` credential card anchored cleanly (`AI Engineer · AIDT, HUTECH`, `B.S. Software Engineering · HUTECH (Outstanding Student 24–25)`, `Backend Intern · Amethyst Medical`, `Ho Chi Minh City · EN & VI`) + `GitHub`, `LinkedIn`, `Morphix` quick links.

- [ ] **Step 4: Create `app/components/beats/MorphixBeat.tsx` (Beat 1)**

Left: `morphix.svg` logo + `Live · v0.1.7` pill, headline, description, 2 highlights, stats (`< 15 ms`, `~28 MB`, `30+`), `Visit site ↗` + `Source ↗`.
Right: Floating `<MorphixSimulator />` with `motion` right entrance and soft teal ambient shadow.

- [ ] **Step 5: Create `app/components/beats/BlurBeat.tsx` (Beat 2)**

Left: `blur.webp` logo + `Case Study · 2025` pill, headline, description, compact vertical 4-step Kafka/ONNX pipeline with `.pipeline-packet` traveling downward, stats (`24 ms`, `1.48×`, `5`), `Source ↗`.
Right: Floating light macOS window housing `<BlurVideo />`.

- [ ] **Step 6: Commit Task 3**

```bash
git add app/components/MorphixSimulator.tsx app/components/BlurVideo.tsx app/components/beats/HeroBeat.tsx app/components/beats/MorphixBeat.tsx app/components/beats/BlurBeat.tsx
git commit -m "feat: add spring motion to MorphixSimulator and create Hero, Morphix, Blur beats"
```

---

### Task 4: Build Beats 3–5 (`SystemsBeat`, `CapabilitiesBeat`, `ContactBeat`), Wire `app/page.tsx`, and Clean Up Superseded Files

**Files:**
- Create: `app/components/beats/SystemsBeat.tsx`
- Create: `app/components/beats/CapabilitiesBeat.tsx`
- Create: `app/components/beats/ContactBeat.tsx`
- Modify: `app/page.tsx`
- Delete: `app/components/Hero.tsx`, `app/components/Work.tsx`, `app/components/Services.tsx`, `app/components/Process.tsx`, `app/components/Contact.tsx`

**Interfaces:**
- Consumes: `useLanguage()`, `translations.en.contact.form`, `/ecommerce.jpg`, `/logos/coral.svg`, `ScrollStage`, `Navigation`, `Footer`.
- Produces: Complete 6-beat choreography in `app/page.tsx` with zero TypeScript errors.

- [ ] **Step 1: Create `app/components/beats/SystemsBeat.tsx` (Beat 3)**

Left: `t.work.systems` eyebrow, `<h2>`, description of concurrency-safe backend + low-latency Linux desktop engineering.
Right: Twin staggered floating cards (`whileHover={{ y: -4 }}`):
- **Neuro Ecommerce API:** `ecommerce.jpg` logo, badges, title, description, HTTP mini-window (`POST /flash-sale · LOCKED` highlighted), `Source ↗`.
- **Coral Audio:** `coral.svg` logo, badges, title, description, animated 9-bar `.eq-bar` DSP visualizer (`60Hz–16kHz`), `Source ↗`.

- [ ] **Step 2: Create `app/components/beats/CapabilitiesBeat.tsx` (Beat 4)**

Left: `Capabilities` eyebrow, `<h2>`, 3 staggered floating rows (`Production AI & NLP`, `Event-Driven Backends`, `End-to-End Products & Native Tools` with full descriptions and tech pills).
Right: `How I Work` eyebrow, `<h2>`, 2×2 staggered floating process cards (`Written spec first`, `Weekly working demos`, `Benchmarked & tested`, `Production ready` with full descriptions).

- [ ] **Step 3: Create `app/components/beats/ContactBeat.tsx` (Beat 5)**

Left: `Contact` eyebrow, `<h2>`, full pitch, direct email (`phamvansy204@gmail.com`), `Download CV ↓`, `GitHub ↗`, `LinkedIn ↗`.
Right: Floating Formspree card (`https://formspree.io/f/meoylvrv`) preserving index-based selections, 5 purpose chips (`AI Feature`, `Backend / API`, `Full MVP`, `Full-time Role`, `Collaboration`), optional `Budget` & `Timeline` chips, `Details` (`rows={3}`), loading/sent/error banners, and animated submit button (`whileTap={{ scale: 0.98 }}`).

- [ ] **Step 4: Wire `app/page.tsx` and remove superseded files**

Connect `ScrollStage` (hosting `Navigation` + Beats 0–5 cleanly) and `Footer` in `app/page.tsx`. Delete superseded `Hero.tsx`, `Work.tsx`, `Services.tsx`, `Process.tsx`, `Contact.tsx`.

- [ ] **Step 5: Verify `npx tsc --noEmit && npm run lint && npm run build`**

Run: `npx tsc --noEmit && npm run lint && npm run build`
Expected: Exit code `0` across TypeScript, ESLint, and Next.js production build.

- [ ] **Step 6: Commit Task 4**

```bash
git add app/components/beats/ app/page.tsx
git rm app/components/Hero.tsx app/components/Work.tsx app/components/Services.tsx app/components/Process.tsx app/components/Contact.tsx
git commit -m "feat: complete 6-beat scroll choreography portfolio and clean up superseded components"
```

---

### Task 5: Comprehensive Multi-Viewport & Interactive Motion Verification in Microsoft Edge

**Files:**
- Modify (only if Edge audit catches layout/overflow/clipping/focus issues): affected components in `app/`

**Interfaces:**
- Consumes: Built `.next` production app served on port `3005`, `/usr/bin/microsoft-edge`.
- Produces: Verified zero-defect build across `390×844`, `768×1024`, `1024×768`, `1440×620` (short-height fallback), `1440×900`, and `1920×1080`.

- [ ] **Step 1: Start production server (`npx next start -p 3005`) and test SSR endpoints**

Verify `ca-pub-7965148254310152` in SSR HTML and `200 application/pdf` from `/api/download-cv`.

- [ ] **Step 2: Run Microsoft Edge CDP verification across all viewports & interactions**

Verify:
1. `390×844`, `768×1024`, and `1440×620`: vertical fallback active, zero horizontal overflow (`scrollWidth <= clientWidth`), all 6 beats + footer visible without clipping.
2. `1024×768`, `1440×900`, `1920×1080`: desktop `540vh` sticky stage active, zero horizontal overflow, zero clipping on Beat 4 (`CapabilitiesBeat`) and Beat 5 (`ContactBeat`) inside `h-dvh`.
3. Clicking all 6 header nav buttons jumps smoothly to beats `0..5` and updates the `layoutId` active pill; scrolling through `#runway` advances `activeBeat` `0 → 5`.
4. `MorphixSimulator` interaction (`Video.mov` + action 2 -> `podcast-quay-man-hinh.mp4`) preserved across EN ↔ VI language switch.
5. `BlurVideo` mounts `/Blur_Demo.webm`, all 4 project logos + `profile.webp` (`1000×934`) load with `naturalWidth > 0`, and `ContactBeat` renders 5 purpose chips.
6. Tab focus into an inactive beat automatically scrolls the runway to bring it into view.
7. Visually inspect screenshots of Beat 0, Beat 1, Beat 3, and Beat 5 via `read_file`.

- [ ] **Step 3: Fix any defects uncovered, re-verify build + Edge audit, stop server, and commit**

Ensure `npx tsc --noEmit && npm run lint && npm run build` and the Edge audit pass cleanly after any fix, then restart `npm run dev` on port `3000` if needed for user preview.
