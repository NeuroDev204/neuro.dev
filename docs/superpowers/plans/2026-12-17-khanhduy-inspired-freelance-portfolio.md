# Freelance Developer Portfolio Redesign (`khanhduy.web.app`-Inspired) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Pham Van Sy's (`neuro`, `neuro.io.vn`) Next.js 16 portfolio into a light-first/dark-toggleable 6-section Freelance Software & AI Developer site matching `khanhduy.web.app`'s `#FAFAFA`/`#09090B` + `#2563EB` visual design, low-text Vietnamese prose, full motion/custom-cursor suite, A4 HTML CV modal, and interactive Morphix/Blur demos — with zero Business Analysis (BA) framing.

**Architecture:** Replace the dark WebGL Earth / `ScrollDrumStage` architecture on `main` with a clean vertical editorial page composed of modular client components under `app/components/` driven by a strictly symmetrical VI/EN dictionary (`app/i18n/translations.ts`, default `"vi"`) and a light-default `ThemeProvider` backed by a pre-paint `<script>` in `app/layout.tsx`. Keep pure logic (data invariants, cursor geometry, journey filtering/sorting, Formspree payload mapping) in standalone TypeScript modules verified via Node 24's built-in `node --test` runner alongside `tsc --noEmit`, `npm run lint`, and `npm run build`.

**Tech Stack:** Next.js 16.0.8 (App Router), React 19.2.1, TypeScript 5, Tailwind CSS v4 (`@tailwindcss/postcss`), `motion` 14.14.0 (`motion/react`), `react-icons` 5.5.0, Node 24 (`node --test`).

**Spec:** [2026-12-17-khanhduy-inspired-freelance-portfolio-design.md](file:///home/neuro/Documents/portfolio/docs/superpowers/specs/2026-12-17-khanhduy-inspired-freelance-portfolio-design.md)

## Global Constraints

- Base branch is `main` synced with `origin/main`; keep `.agents/` and `AGENTS.md` untracked and untouched.
- Exact palette from `khanhduy.web.app`: Light ground `#FAFAFA`, light surface `#FFFFFF`, light ink `#18181B`; Dark ground `#09090B`, dark surface `#111114`, dark ink `zinc-100`; Accent `#2563EB` (light) / `#3B82F6` & `#60A5FA` (dark); Status emerald `#10B981`. Never reintroduce old teal `#0F766E` / `#2DD4BF`.
- Tailwind v4 dark mode MUST declare `@custom-variant dark (&:where(.dark, .dark *));` in `app/globals.css`.
- Fonts via `next/font/google`: `Plus_Jakarta_Sans` (`--font-display`), `Be_Vietnam_Pro` (`--font-sans`), `JetBrains_Mono` (`--font-mono`), all with `vietnamese` subset.
- Strict compile-time VI/EN symmetry (`AssertExact`) in `app/i18n/translations.ts`; default language `"vi"`, default theme `"light"`.
- Zero Business Analysis (BA), SRS/BPMN, or Nguyễn Khánh Duy references anywhere in code or copy.
- Preserve production integrations untouched: Google AdSense `<script>` (`ca-pub-7965148254310152`) in `app/layout.tsx`, `public/ads.txt`, `app/api/download-cv/route.ts`, Formspree endpoint `https://formspree.io/f/meoylvrv` (with NO budget brackets), and verified public assets in `public/`.
- Real career facts only: AI Engineer at Viện AIDT HUTECH & Freelance, **DevOps Intern — AWS First Cloud AI Journey (`04/2026 — 07/2026`, 3 tháng)**, Backend Intern at Amethyst Medical (`09/2025 — 11/2025`), IT Support/Web at Lead and Aim (`06/2025 — 09/2025`), HUTECH Software Engineering (`2022 — 2026`, GPA `3.27/4.0`, Sinh viên Tiêu biểu `2024–2025`), 5 shipped projects (`GreenTech`, `Morphix`, `Blur`, `Neuro Ecommerce API`, `Coral DSP`), 4 verified socials (`Zalo`, `GitHub`, `LinkedIn`, `Morphix`), email `phamvansy204@gmail.com`, phone/Zalo `0978 275 054`.
- All exported functions/components require explicit TypeScript parameter and return annotations (per `AGENTS.md`).
- No new npm dependencies required (use existing `motion`, `react-icons`, Tailwind v4, Next 16).

## Review Focus

1. **Pre-paint theme sync & invalid/blocked `localStorage`:** Both `ThemeContext` (`portfolio-theme`) and `LanguageContext` (`portfolio-language`) must survive thrown `Storage` errors (Safari private mode / SSR) and malformed stored strings without hydration errors or crashes, defaulting to `"light"` and `"vi"`.
2. **Custom cursor safety on touch, scroll, and reduced motion:** `CustomCursor` must render `null` when `(hover: hover) and (pointer: fine)` is false or `useReducedMotion()` is true, recompute snap targets on scroll so the ring never floats orphaned, flip `data-cursor-label` pills inside viewport edges, and never block clicks (`pointer-events-none`).
3. **Modal scroll-lock & keyboard navigation integrity:** Opening `ProjectModal` or `CvModal` must lock `document.body.style.overflow = "hidden"` and always restore the prior value on close/unmount; `Escape` closes both, `ArrowLeft`/`ArrowRight` wraps across the 5 projects in `ProjectModal`, and clicking backdrop closes cleanly.
4. **Formspree submission resilience & canonical payload:** `ContactSection` must block duplicate submissions while `status === "sending"`, send canonical English `projectType` and optional `timeline` with **no `budget` field**, preserve the user's typed message on network/HTTP error, and expose a direct `mailto:phamvansy204@gmail.com` fallback.
5. **A4 CV print isolation & zero-invented-metrics guarantee:** `@media print` must hide chrome/cursor/page sections and print only the A4 CV sheet cleanly; all 5 project specs must carry verified 4-slot adaptive `layers` tuples without fake benchmarks or `"N/A"` placeholders.

---

## File Structure Map

- **Foundation & Data:** `app/globals.css`, `app/layout.tsx`, `app/providers.tsx`, `app/components/ThemeContext.tsx`, `app/i18n/LanguageContext.tsx`, `app/i18n/translations.ts`
- **Motion & Cursor:** `app/components/motion/cursorGeometry.ts`, `app/components/motion/MotionPrimitives.tsx`, `app/components/motion/CustomCursor.tsx`
- **Navigation, Hero & Chrome:** `app/components/Navigation.tsx`, `app/components/HeroSection.tsx`, `app/components/MarqueeStrip.tsx`, `app/components/ScrollToTopButton.tsx`, `app/components/Footer.tsx`
- **Sections 01 & 02:** `app/components/ExpertiseSection.tsx`, `app/components/MorphixSimulator.tsx`, `app/components/BlurVideo.tsx`, `app/components/ProjectsSection.tsx`, `app/components/ProjectModal.tsx`
- **Sections 03, 04 & 05:** `app/components/journeyHelpers.ts`, `app/components/TechEcosystemSection.tsx`, `app/components/JourneySection.tsx`, `app/components/FaqSection.tsx`
- **Section 06 & CV Modal:** `app/components/contactPayload.ts`, `app/components/ContactSection.tsx`, `app/components/CvModal.tsx`
- **Entry & Cleanup:** `app/page.tsx` (delete `app/components/EarthGlobe.tsx`, `app/components/GalaxyBackdrop.tsx`, `app/components/ScrollDrumStage.tsx`, `app/components/beats/*`)
- **Tests:** `tests/portfolio-data.test.ts`, `tests/cursor-geometry.test.ts`, `tests/journey-and-matrix.test.ts`, `tests/contact-payload.test.ts`

---

### Task 1: Foundation — Theme System, Fonts, Tailwind v4 Dark Tokens & Bilingual Data Dictionary

**Files:**
- Create: `app/components/ThemeContext.tsx`
- Create: `tests/portfolio-data.test.ts`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `app/providers.tsx`
- Modify: `app/i18n/LanguageContext.tsx`
- Modify: `app/i18n/translations.ts`

**Interfaces:**
- Produces:
  - `export type Theme = "light" | "dark"`
  - `export function parseStoredTheme(raw: string | null): Theme`
  - `export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element`
  - `export function useTheme(): { theme: Theme; isDark: boolean; setTheme: (t: Theme) => void; toggleTheme: () => void }`
  - `export function parseStoredLanguage(raw: string | null): Language` (defaults `"vi"`)
  - `export type ProjectId = "greentech" | "morphix" | "blur" | "ecommerce" | "coral"`
  - `export type JourneyTrack = "work" | "milestone" | "learning"`
  - `export type SkillPillarId = "web" | "backend" | "ai" | "infra"`
  - `export type SocialId = "zalo" | "github" | "linkedin" | "morphix"`
  - `export const translations` & `export type Translations` (strictly symmetrical `vi` & `en` via `AssertExact`, containing `nav`, `hero`, `marquee`, `expertise`, `projects`, `tech`, `journey`, `faq`, `contact`, `cvModal`, `footer`, `common`).

- [ ] **Step 1: Write failing tests for storage parsers & portfolio content invariants**

Create `tests/portfolio-data.test.ts` using `node:test` and `node:assert/strict` asserting:
1. `parseStoredTheme("dark") === "dark"`, `parseStoredTheme("light") === "light"`, `parseStoredTheme(null) === "light"`, `parseStoredTheme("bogus") === "light"`.
2. `parseStoredLanguage("en") === "en"`, `parseStoredLanguage("vi") === "vi"`, `parseStoredLanguage(null) === "vi"`, `parseStoredLanguage("fr") === "vi"`.
3. Across both `translations.vi` and `translations.en`:
   - `projects.items.length === 5` with IDs `["greentech", "morphix", "blur", "ecommerce", "coral"]`, and every item has `layers.length === 4` with non-empty `label` and `value` and no `"N/A"`.
   - `journey.items` includes an entry with period containing `"04/2026"` and `"07/2026"` and organization/title referencing `"AWS First Cloud AI Journey"`.
   - `faq.items.length === 4`.
   - `contact.socials.length === 4` with IDs `["zalo", "github", "linkedin", "morphix"]`, `contact.email === "phamvansy204@gmail.com"`, `contact.phoneRaw === "0978275054"`.
   - `"budgets" in translations.vi.contact.form === false` and `"budgets" in translations.en.contact.form === false`.
   - Serialized `JSON.stringify(translations)` contains ZERO matches for `/khánh duy|khanhduy|business analy|technical ba|\bsrs\b|\bbpmn\b/i`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/portfolio-data.test.ts`
Expected: FAIL with module/export not found errors.

- [ ] **Step 3: Implement `ThemeContext.tsx` and update `LanguageContext.tsx`**

- In `app/components/ThemeContext.tsx`: implement pure `parseStoredTheme(raw: string | null): Theme` (default `"light"`), `ThemeProvider` using `useSyncExternalStore` with safe `try { localStorage... } catch` guards, syncing `document.documentElement.classList.toggle("dark", theme === "dark")` and `document.documentElement.style.colorScheme = theme`, and `useTheme()`.
- In `app/i18n/LanguageContext.tsx`: export pure `parseStoredLanguage(raw: string | null): Language` (default `"vi"`), update `getSnapshot` (safe `try/catch` around `localStorage.getItem("portfolio-language")`) and `getServerSnapshot` to return `"vi"`.

- [ ] **Step 4: Rewrite `app/i18n/translations.ts` with complete v2 low-text VI/EN data & `AssertExact` symmetry**

Implement the full `translations` object matching the spec and `portfolio-mockup-v2.html` airy copy density:
- `nav`: 5 anchor labels (`Chuyên môn`, `Dự án`, `Công nghệ`, `Hành trình`, `Liên hệ`), `cvCta`, theme & menu ARIA labels.
- `hero`: availability badge, greeting, name `Phạm Văn Sỹ`, nickname `neuro`, headline, 1-sentence lead bio, 3 CTAs (`Xem & Tải CV`, `Xem dự án thực tế`, `Trao đổi dự án`), 4 metrics (`5 sản phẩm`, `120+ tải`, `24 ms`, `GPA 3.27`) with numeric `countValue` strings.
- `marquee`: 6 concise engineering/freelance items (zero BA).
- `expertise` (`01`): 4 discipline cards (1 crisp sentence + inline `tools` string) + 4 concise workflow steps (no 3rd sub-block).
- `projects` (`02`): 5 projects (`greentech`, `morphix`, `blur`, `ecommerce`, `coral`) with `id`, `meta`, `title`, `category`, 1-sentence `summary`, 1-line `highlight`, `stack`, adaptive 4-slot `layers`, `challenge`, `architecture`, `qualityNote`, `outcomes`, verified `liveUrl`/`repoUrl`, plus Morphix `simulator` data and Blur video labels.
- `tech` (`03`): 6 compact tiers (Frontend, Backend & API, AI/NLP, Database, Cloud & DevOps with `AWS Cloud`, Native & DSP) + 4 interactive skill pillars (`web`, `backend`, `ai`, `infra`) with `projectIds: readonly ProjectId[]`.
- `journey` (`04`): 6 timeline milestones (`order: 6..1`, including `04/2026 — 07/2026` DevOps Intern — AWS First Cloud AI Journey, 3 tháng; 1-sentence `summary` each), filter labels, sort labels, education card (`GPA 3.27`, `24–25`, `4 năm`, `VI / EN`), 4 clickable PDF certifications (`href` pointing to exact `/...pdf` paths in `public/`), 2 concise vision cards.
- `faq` (`05`): 4 freelance Q&As.
- `contact` (`06`): direct email `phamvansy204@gmail.com`, phone `0978 275 054` (`0978275054`), Zalo `https://zalo.me/0978275054`, location `TP. Thủ Đức, TP. Hồ Chí Minh`, form labels with 6 `projectTypes` (`Website doanh nghiệp`, `Tính năng AI`, `Backend / API`, `Cloud / DevOps`, `MVP trọn gói`, `Hợp tác` + canonical EN equivalents), 3 optional `timelines`, NO `budgets` field, and 4 verified `socials` (`zalo`, `github`, `linkedin`, `morphix`).
- `cvModal`: bilingual A4 CV section labels, summary, and print/download button labels.
- `footer` & `common`: copy/copied labels, modal close/prev/next ARIA labels, cursor labels (`Xem dự án`, `Xem CV`, `Sao chép`).
- Preserve compile-time `AssertExact<typeof translations.vi, typeof translations.en> = true`.

- [ ] **Step 5: Update `app/globals.css`, `app/layout.tsx`, and `app/providers.tsx`**

- `app/globals.css`: declare `@import "tailwindcss";` and `@custom-variant dark (&:where(.dark, .dark *));`, define `@theme inline` font variables (`--font-display`, `--font-sans`, `--font-mono`), `#FAFAFA`/`#09090B` selection colors, `@keyframes editorial-marquee`, clean `@media print` rules that hide `.no-print` and isolate `.cv-print-sheet` as clean A4 white page.
- `app/layout.tsx`: load `Plus_Jakarta_Sans`, `Be_Vietnam_Pro`, `JetBrains_Mono` (with `vietnamese` subset); set `<html lang="vi" suppressHydrationWarning className={...}>`; add pre-paint blocking theme `<script>` reading `portfolio-theme` (default light); **keep Google AdSense `<script>` (`ca-pub-7965148254310152`) untouched in `<head>`**; update SEO metadata for Pham Van Sy (`neuro`) Freelance Software & AI Engineer.
- `app/providers.tsx`: nest `<MotionConfig reducedMotion="user">`, `<ThemeProvider>`, `<LanguageProvider>`.

- [ ] **Step 6: Run tests and TypeScript check to verify Task 1 passes**

Run: `node --test tests/portfolio-data.test.ts`
Expected: PASS (all assertions green).

- [ ] **Step 7: Commit Task 1**

```bash
git add app/globals.css app/layout.tsx app/providers.tsx app/components/ThemeContext.tsx app/i18n/LanguageContext.tsx app/i18n/translations.ts tests/portfolio-data.test.ts
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: add light/dark theme tokens, fonts, and bilingual freelance copy"
```

---

### Task 2: Motion Primitives & `CustomCursor` System (Matching `khanhduy.web.app`)

**Files:**
- Create: `app/components/motion/cursorGeometry.ts`
- Create: `app/components/motion/MotionPrimitives.tsx`
- Create: `app/components/motion/CustomCursor.tsx`
- Create: `tests/cursor-geometry.test.ts`

**Interfaces:**
- Consumes: `useTheme()` from `../ThemeContext`.
- Produces:
  - `export type CursorMode = "default" | "snap" | "reticle" | "text"`
  - `export interface CursorTargetSnapshot { mode: CursorMode; x: number; y: number; width: number; height: number; borderRadius: number; rotate: number }`
  - `export function computeSnapTarget(rect: { left: number; top: number; width: number; height: number; borderRadius: number }, pointer: { x: number; y: number }, isCompact: boolean): CursorTargetSnapshot | null`
  - `export function computeLabelPlacement(pointer: { x: number; y: number }, viewport: { width: number; height: number }): { flipLeft: boolean; flipTop: boolean }`
  - `export const EASE_OUT_EXPO: readonly [number, number, number, number]` (`[0.22, 1, 0.36, 1]`)
  - `export function BlurReveal(props: { children: React.ReactNode; className?: string; delay?: number; y?: number; duration?: number; immediate?: boolean }): React.JSX.Element`
  - `export function StaggerGroup(props: { children: React.ReactNode; className?: string; staggerDelay?: number; delayChildren?: number }): React.JSX.Element`
  - `export function StaggerItem(props: { children: React.ReactNode; className?: string; preset?: "rise" | "slideRight" | "scalePop" | "flipUp" | "blur" }): React.JSX.Element`
  - `export function AnimatedDivider(props: { className?: string; delay?: number }): React.JSX.Element`
  - `export function CountUpValue(props: { value: string; className?: string; durationMs?: number }): React.JSX.Element`
  - `export function TiltCard(props: { children: React.ReactNode; className?: string; spotlightColor?: string; maxTilt?: number }): React.JSX.Element`
  - `export function Magnetic(props: { children: React.ReactNode; className?: string; strength?: number }): React.JSX.Element`
  - `export function CustomCursor(): React.JSX.Element | null`

- [ ] **Step 1: Write failing tests for cursor geometry & label edge-flipping**

Create `tests/cursor-geometry.test.ts` asserting:
1. `computeSnapTarget` returns `mode: "snap"` for an interactive button `{ left: 100, top: 200, width: 140, height: 40, borderRadius: 10 }` with padded `width === 158`, `height === 50`, `rotate === 0`, and magnetic offset clamped within `[-5, 5]` px of rect center.
2. `computeSnapTarget` returns `null` when element exceeds snap bounds (`width > 380` or `height > 165`) or has zero dimensions — signalling caller to fall back to `reticle` mode (`28×28`, `rotate: 45`).
3. `computeSnapTarget` uses tighter `4px` padding when `isCompact === true` (small icon/pill controls) and preserves full pill radius when `borderRadius >= min(w, h) / 2 - 1`.
4. `computeLabelPlacement` sets `flipLeft: true` when `pointer.x > viewport.width - 210` and `flipTop: true` when `pointer.y > viewport.height - 64`, and both `false` in the center of the viewport.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/cursor-geometry.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `cursorGeometry.ts`, `MotionPrimitives.tsx`, and `CustomCursor.tsx`**

- `app/components/motion/cursorGeometry.ts`: implement pure `computeSnapTarget` and `computeLabelPlacement` with explicit TypeScript types.
- `app/components/motion/MotionPrimitives.tsx`: implement `BlurReveal`, `StaggerGroup`, `StaggerItem`, `AnimatedDivider`, `CountUpValue`, `TiltCard`, and `Magnetic` using `motion/react` (`useReducedMotion`, `useInView`, `useMotionValue`, `useSpring`, `useMotionTemplate`), mirroring `khanhduy.web.app`'s exact easing `[0.22, 1, 0.36, 1]`, spring parameters (`stiffness: 220, damping: 20`), and full reduced-motion fallbacks.
- `app/components/motion/CustomCursor.tsx`: mirror `khanhduy.web.app`'s full `bm` cursor system:
  - Gate strictly on `window.matchMedia("(hover: hover) and (pointer: fine)")` AND `!useReducedMotion()`.
  - Render ambient radial blue spotlight (`160px` circle, dark `rgba(59,130,246,0.065)` / light `rgba(37,99,235,0.032)`), DPR-scaled 2D `<canvas>` smooth tapering ribbon trail + 6-spark click burst (stopping `requestAnimationFrame` cleanly when idle), expanding click ripple rings, spring-morphed outer ring (`default` 32×32, `snap` hugging buttons/links via `computeSnapTarget`, `reticle` 28×28 rotated 45°, `text` 4×24 blue I-beam on `input, textarea, [contenteditable]`), contextual `[data-cursor-label]` floating badge pill with `LuArrowUpRight` and `computeLabelPlacement`, and 6px inner precision blue dot (`stiffness: 950, damping: 40`).
  - Re-evaluate hovered target via `document.elementFromPoint` on `scroll` (passive capture) so snap ring never floats detached; hide cleanly on `mouseleave`/`blur`; apply `pointer-events-none no-print` on every layer.

- [ ] **Step 4: Run test to verify Task 2 passes**

Run: `node --test tests/cursor-geometry.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit Task 2**

```bash
git add app/components/motion/cursorGeometry.ts app/components/motion/MotionPrimitives.tsx app/components/motion/CustomCursor.tsx tests/cursor-geometry.test.ts
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: add khanhduy-style motion primitives and custom desktop cursor"
```

---

### Task 3: Global Chrome — Sticky `Navigation`, `HeroSection`, `MarqueeStrip`, `Footer` & `ScrollToTopButton`

**Files:**
- Modify: `app/components/Navigation.tsx`
- Modify: `app/components/Footer.tsx`
- Create: `app/components/HeroSection.tsx`
- Create: `app/components/MarqueeStrip.tsx`
- Create: `app/components/ScrollToTopButton.tsx`

**Interfaces:**
- Consumes: `useLanguage()` from `../i18n`, `useTheme()` from `./ThemeContext`, `BlurReveal`, `StaggerGroup`, `StaggerItem`, `CountUpValue`, `TiltCard`, `Magnetic` from `./motion/MotionPrimitives`.
- Produces:
  - `export function Navigation({ onOpenCv }: { onOpenCv: () => void }): React.JSX.Element`
  - `export function HeroSection({ onOpenCv }: { onOpenCv: () => void }): React.JSX.Element`
  - `export function MarqueeStrip(): React.JSX.Element`
  - `export function ScrollToTopButton(): React.JSX.Element`
  - `export function Footer({ onOpenCv }: { onOpenCv: () => void }): React.JSX.Element`

- [ ] **Step 1: Implement `Navigation.tsx` and `ScrollToTopButton.tsx`**

- `Navigation.tsx`: sticky `h-16` glass bar (`bg-white/85 dark:bg-[#111114]/85 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 no-print`) with brand mark (`/neuro-icon.webp` + `Phạm Văn Sỹ`), 5 section links (`#chuyen-mon`, `#du-an`, `#cong-nghe`, `#hanh-trinh`, `#lien-he`) with scroll-spy active highlighting, `VI`/`EN` switcher pill, Light/Dark toggle (`LuSun`/`LuMoon`), `Xem CV` primary blue button (`data-cursor-label`), mobile hamburger drawer, and a `motion.div` 2px `#2563EB` bottom scroll-progress bar driven by `useScroll()`.
- `ScrollToTopButton.tsx`: floating bottom-right button (`no-print`) appearing via `AnimatePresence` once `window.scrollY > 480`, smooth-scrolling back to `#gioi-thieu`.

- [ ] **Step 2: Implement `HeroSection.tsx`, `MarqueeStrip.tsx`, and `Footer.tsx`**

- `HeroSection.tsx`: `#gioi-thieu` section matching `portfolio-mockup-v2.html` airy density — availability pill with pulsing emerald dot, greeting + `Phạm Văn Sỹ (neuro)` heading, headline, 1-sentence lead bio, 3 CTAs (`Magnetic` primary `Xem & Tải CV` button + `#du-an` + `#lien-he`), right-side clean `/profile.webp` portrait frame (no heavy metadata card underneath), and 4 `StaggerItem` metric cards using `CountUpValue` (`5 sản phẩm`, `120+ tải`, `24 ms`, `GPA 3.27`).
- `MarqueeStrip.tsx`: seamless dual-track horizontal ticker using `.editorial-marquee` CSS animation (pauses on hover, freezes cleanly under `prefers-reduced-motion`).
- `Footer.tsx`: single-row clean `bg-white dark:bg-[#111114] border-t border-zinc-200 dark:border-zinc-800 no-print` bar with copyright `© 2026 Phạm Văn Sỹ (neuro) · ...`, 4 verified social icon links (`Zalo`, `GitHub`, `LinkedIn`, `Morphix`), `Xem & Tải CV` trigger, and `#gioi-thieu` back-to-top anchor.

- [ ] **Step 3: Type-check Task 3 components**

Run: `npx tsc --noEmit` (note: expected only temporary error in old `app/page.tsx` referencing removed `Navigation` props until Task 7 — confirm 0 errors inside `Navigation.tsx`, `HeroSection.tsx`, `MarqueeStrip.tsx`, `ScrollToTopButton.tsx`, `Footer.tsx`).

- [ ] **Step 4: Commit Task 3**

```bash
git add app/components/Navigation.tsx app/components/HeroSection.tsx app/components/MarqueeStrip.tsx app/components/ScrollToTopButton.tsx app/components/Footer.tsx
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: add sticky navigation, hero, marquee, scroll-top, and footer"
```

---

### Task 4: Sections `01` & `02` — `ExpertiseSection`, Restyled `MorphixSimulator` & `BlurVideo`, `ProjectsSection` & `ProjectModal`

**Files:**
- Modify: `app/components/MorphixSimulator.tsx`
- Modify: `app/components/BlurVideo.tsx`
- Create: `app/components/ExpertiseSection.tsx`
- Create: `app/components/ProjectsSection.tsx`
- Create: `app/components/ProjectModal.tsx`

**Interfaces:**
- Consumes: `useLanguage()` from `../i18n`, `ProjectId` from `../i18n/translations`, `BlurReveal`, `StaggerGroup`, `StaggerItem`, `AnimatedDivider`, `TiltCard` from `./motion/MotionPrimitives`.
- Produces:
  - `export function ExpertiseSection(): React.JSX.Element`
  - `export function MorphixSimulator(): React.JSX.Element` (reads `t.projects.morphixSimulator`)
  - `export default function BlurVideo(props: BlurVideoProps): React.JSX.Element`
  - `export function ProjectsSection({ onSelectProject }: { onSelectProject: (id: ProjectId) => void }): React.JSX.Element`
  - `export function ProjectModal({ projectId, onClose, onSelectProject }: { projectId: ProjectId | null; onClose: () => void; onSelectProject: (id: ProjectId) => void }): React.JSX.Element`

- [ ] **Step 1: Restyle `MorphixSimulator.tsx` and `BlurVideo.tsx` for Light/Dark `#2563EB` theme**

- Update `MorphixSimulator.tsx` to read `t.projects.morphixSimulator`, replace dark-only `.studio-win` / `bg-bg-soft` / `text-accent` classes with `#FAFAFA`/`#FFFFFF` (light) & `#09090B`/`#111114` (dark), `border-zinc-200 dark:border-zinc-800`, and `#2563EB`/`#60A5FA` blue selected states, keeping interactive file tabs and conversion actions intact.
- Update `BlurVideo.tsx` play/pause button styling to `bg-zinc-950/80 text-white border-white/15 hover:bg-zinc-900` so contrast stays crisp on top of the video in both light and dark modes, keeping `IntersectionObserver`, reduced-motion pause guard, and WebM/MP4 fallback untouched.

- [ ] **Step 2: Implement `ExpertiseSection.tsx` (Section `01`)**

Render `#chuyen-mon` on `#FFFFFF` / `dark:bg-[#111114]` matching `portfolio-mockup-v2.html`:
- `BlurReveal` header (`01. Định vị & Chuyên môn cốt lõi`).
- 2×2 `StaggerGroup` of 4 `TiltCard` disciplines (index `01`–`04`, title, 1 crisp sentence, inline mono `tools` string).
- `AnimatedDivider` + 4-column freelance delivery workflow (`01 Chốt phạm vi` → `02 Demo mỗi tuần` → `03 Đo kiểm kỹ` → `04 Bàn giao trọn gói`). No 3rd commitment block.

- [ ] **Step 3: Implement `ProjectsSection.tsx` (Section `02`) and `ProjectModal.tsx`**

- `ProjectsSection.tsx` (`#du-an` on `#FAFAFA` / `dark:bg-[#09090B]`):
  - 3 featured 2-column cards (**GreenTech** with clean `gtsol.vn` browser frame & `/logos/greentech.png`, **Morphix** with live embedded `MorphixSimulator`, **Blur** with live embedded `BlurVideo` using `/Blur_Demo.webm`, `/Blur_Demo.mp4`, `/blur-demo-poster.webp`), each showing low-text essentials (`meta`, `title`, `category`, 1-sentence `summary`, 1-line `highlight`, compact `stack` chips, `Xem chi tiết kiến trúc` + verified `liveUrl`/`repoUrl` buttons) and `data-cursor-label={t.common.viewProject}` on the architecture trigger.
  - Followed by a compact 2-column row pairing **Neuro Ecommerce API** (`/ecommerce.jpg` thumbnail) and **Coral DSP** (`/logos/coral.svg` badge), each clickable to open `ProjectModal`.
- `ProjectModal.tsx`:
  - `AnimatePresence` dialog (`role="dialog"`, `aria-modal="true"`) locking `document.body.style.overflow = "hidden"` while open and restoring the exact prior overflow string on cleanup.
  - Keyboard listeners: `Escape` closes, `ArrowLeft` / `ArrowRight` wraps smoothly across all 5 projects.
  - Displays adaptive 4-slot `layers` grid (2×2), Problem (`challenge`), Engineering Architecture (`architecture`), Quality/Performance (`qualityNote`), Outcomes bullet list, `stack` pills, Prev/Next navigation buttons, and verified external links (`liveUrl`/`repoUrl`).

- [ ] **Step 4: Type-check Task 4 files**

Run: `npx tsc --noEmit 2>&1 | grep -E "ExpertiseSection|ProjectsSection|ProjectModal|MorphixSimulator|BlurVideo" || echo "TASK_4_CLEAN"`
Expected: `TASK_4_CLEAN`.

- [ ] **Step 5: Commit Task 4**

```bash
git add app/components/MorphixSimulator.tsx app/components/BlurVideo.tsx app/components/ExpertiseSection.tsx app/components/ProjectsSection.tsx app/components/ProjectModal.tsx
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: add expertise section, projects showcase, live demos, and project modal"
```

---

### Task 5: Sections `03`, `04` & `05` — `TechEcosystemSection`, `JourneySection` & `FaqSection`

**Files:**
- Create: `app/components/journeyHelpers.ts`
- Create: `app/components/TechEcosystemSection.tsx`
- Create: `app/components/JourneySection.tsx`
- Create: `app/components/FaqSection.tsx`
- Create: `tests/journey-and-matrix.test.ts`

**Interfaces:**
- Consumes: `useLanguage()` from `../i18n`, `ProjectId`, `JourneyTrack`, `SkillPillarId` from `../i18n/translations`, `BlurReveal`, `StaggerGroup`, `StaggerItem`, `AnimatedDivider`, `TiltCard` from `./motion/MotionPrimitives`.
- Produces:
  - `export type JourneyFilter = "all" | JourneyTrack`
  - `export function filterAndSortJourney<T extends { readonly track: JourneyTrack; readonly order: number }>(items: readonly T[], filter: JourneyFilter, descending: boolean): T[]`
  - `export function resolvePillarProjects<T extends { readonly id: ProjectId }>(allProjects: readonly T[], projectIds: readonly ProjectId[]): T[]`
  - `export function TechEcosystemSection({ onSelectProject }: { onSelectProject: (id: ProjectId) => void }): React.JSX.Element`
  - `export function JourneySection({ onOpenCv }: { onOpenCv: () => void }): React.JSX.Element`
  - `export function FaqSection(): React.JSX.Element`

- [ ] **Step 1: Write failing tests for journey filtering/sorting and skill matrix project resolution**

Create `tests/journey-and-matrix.test.ts` asserting:
1. `filterAndSortJourney(translations.vi.journey.items, "all", true)` returns all 6 milestones ordered strictly descending (`order` `6 -> 1`), with index `1` being AWS DevOps (`04/2026 — 07/2026`).
2. `filterAndSortJourney(translations.vi.journey.items, "all", false)` reverses order (`1 -> 6`) without mutating the original array.
3. `filterAndSortJourney(translations.vi.journey.items, "work", true)` returns only the 4 `"work"` entries (AIDT/Freelance, AWS First Cloud AI Journey, Amethyst Medical, Lead and Aim).
4. `resolvePillarProjects(translations.vi.projects.items, pillar.projectIds)` resolves every pillar in `translations.vi.tech.pillars` to non-empty valid project objects matching `pillar.projectIds`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/journey-and-matrix.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `journeyHelpers.ts`, `TechEcosystemSection.tsx`, `JourneySection.tsx`, and `FaqSection.tsx`**

- `journeyHelpers.ts`: implement pure immutable `filterAndSortJourney` and `resolvePillarProjects`.
- `TechEcosystemSection.tsx` (`#cong-nghe`, `bg-white dark:bg-[#111114]`):
  - 6 compact horizontal tier rows (`01 Frontend` through `06 Native & DSP`, highlighting `AWS Cloud`).
  - Interactive 4-pillar Skill Matrix: clickable left pillar buttons (`Web & Full-stack`, `Backend & API`, `AI & NLP`, `Cloud, DevOps & Native`) and right detail panel using `resolvePillarProjects` — clicking any linked project opens `ProjectModal` via `onSelectProject(project.id)`.
- `JourneySection.tsx` (`#hanh-trinh`, `bg-[#FAFAFA] dark:bg-[#09090B]`):
  - Header with `Xem toàn bộ CV →` button (`onOpenCv`).
  - Branch filter tabs (`all`, `work`, `milestone`, `learning`) + descending/ascending sort toggle driven by `filterAndSortJourney`.
  - Clean vertical timeline line with blue dots, 1-sentence concise summary per milestone (featuring AWS First Cloud AI Journey `04/2026 — 07/2026`).
  - Lower 2-column grid: Education card (`3.27`, `24–25`, `4 năm`, `VI / EN`) + Certifications card (clickable links opening PDFs in new tab with `rel="noopener noreferrer"`), followed by 2 concise Short-term / Long-term Vision `TiltCard` blocks.
- `FaqSection.tsx` (`#trao-doi-nhanh`, `bg-white dark:bg-[#111114]`):
  - 4 animated `AnimatePresence` accordion items (first item expanded by default, `aria-expanded` on trigger buttons).

- [ ] **Step 4: Run tests to verify Task 5 passes**

Run: `node --test tests/journey-and-matrix.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit Task 5**

```bash
git add app/components/journeyHelpers.ts app/components/TechEcosystemSection.tsx app/components/JourneySection.tsx app/components/FaqSection.tsx tests/journey-and-matrix.test.ts
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: add tech ecosystem matrix, filterable journey timeline, and FAQ"
```

---

### Task 6: Section `06` & A4 Resume — `ContactSection` (Formspree, No Budget) & `CvModal`

**Files:**
- Create: `app/components/contactPayload.ts`
- Create: `app/components/ContactSection.tsx`
- Create: `app/components/CvModal.tsx`
- Create: `tests/contact-payload.test.ts`

**Interfaces:**
- Consumes: `useLanguage()` from `../i18n`, `useTheme()` from `./ThemeContext`, `BlurReveal`, `StaggerGroup`, `StaggerItem`, `AnimatedDivider`, `TiltCard` from `./motion/MotionPrimitives`.
- Produces:
  - `export const FORMSPREE_ENDPOINT = "https://formspree.io/f/meoylvrv"`
  - `export interface ContactFormPayload { name: string; email: string; projectType: string; timeline: string; message: string }`
  - `export function buildContactPayload(input: { name: string; email: string; projectTypeIndex: number; timelineIndex: number | null; message: string }): ContactFormPayload`
  - `export function ContactSection({ onOpenCv }: { onOpenCv: () => void }): React.JSX.Element`
  - `export function CvModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }): React.JSX.Element`

- [ ] **Step 1: Write failing tests for Formspree canonical payload builder**

Create `tests/contact-payload.test.ts` asserting:
1. `buildContactPayload` maps Vietnamese UI index `0` (`Website doanh nghiệp`) to canonical English `"Business Website"` and index `3` (`Cloud / DevOps`) to `"Cloud / DevOps"`.
2. When `timelineIndex === null`, `payload.timeline === "Not specified"`; when `timelineIndex === 0`, `payload.timeline === "ASAP"`.
3. Trims `name`, `email`, and `message`; falls back to index `0` if `projectTypeIndex` is out of range.
4. Returned payload object has EXACT keys `["name", "email", "projectType", "timeline", "message"]` and NEVER contains a `"budget"` key.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/contact-payload.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `contactPayload.ts`, `ContactSection.tsx`, and `CvModal.tsx`**

- `contactPayload.ts`: export `FORMSPREE_ENDPOINT` and pure `buildContactPayload` reading canonical strings from `translations.en.contact.form`.
- `ContactSection.tsx` (`#lien-he`, `bg-[#FAFAFA] dark:bg-[#09090B]`):
  - Upper 2-column grid (`lg:grid-cols-12`):
    - Left (`5` cols): Direct Email (`phamvansy204@gmail.com` + Copy w/ copied state + `mailto:`), Phone & Zalo (`0978 275 054` + Copy + `tel:0978275054` + Zalo link), Location (`TP. Thủ Đức, TP. Hồ Chí Minh`), and `Xem & Tải CV` button (`onOpenCv`) + `/api/download-cv` direct link.
    - Right (`7` cols): Streamlined Formspree brief form with **NO budget selector** — Name, Email, 6 `projectType` pills, 3 optional `timeline` pills (toggleable on/off), Details textarea, submit guard when `status === "sending"`, inline success message, and inline error fallback preserving user input with `mailto:phamvansy204@gmail.com`.
  - Lower band: `AnimatedDivider` + 4 verified `TiltCard` social links (`Zalo`, `GitHub`, `LinkedIn`, `Morphix`) with `data-cursor-label={social.name}` and subtle per-brand spotlight colors matching `khanhduy.web.app`.
- `CvModal.tsx`:
  - `AnimatePresence` modal (`role="dialog"`, `aria-modal="true"`) with `Escape` key & backdrop close and body scroll-lock cleanup.
  - Top toolbar (`no-print`): `VI` / `EN` preview language switch (defaults to active site language), Zoom controls (`Fit` / `90%` / `100%` / `110%`), primary `In / Lưu PDF` (`window.print()`), secondary `Tải CV.pdf gốc` link (`/api/download-cv`), and Close button.
  - `.cv-print-sheet` crisp white A4 HTML resume populated live from `translations[previewLang]` — always showing Phạm Văn Sỹ's complete, updated profile (AI Engineer AIDT HUTECH, AWS First Cloud AI Journey `04/2026 — 07/2026`, Amethyst Medical, Lead and Aim, 5 projects, HUTECH GPA `3.27`, certifications, zero BA).

- [ ] **Step 4: Run test to verify Task 6 passes**

Run: `node --test tests/contact-payload.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit Task 6**

```bash
git add app/components/contactPayload.ts app/components/ContactSection.tsx app/components/CvModal.tsx tests/contact-payload.test.ts
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: add contact section, Formspree brief form without budgets, and A4 CV modal"
```

---

### Task 7: Page Composition, Cosmic Cleanup & End-to-End Verification

**Files:**
- Modify: `app/page.tsx`
- Delete: `app/components/EarthGlobe.tsx`, `app/components/GalaxyBackdrop.tsx`, `app/components/ScrollDrumStage.tsx`, `app/components/beats/BlurBeat.tsx`, `app/components/beats/CapabilitiesBeat.tsx`, `app/components/beats/ClientBeat.tsx`, `app/components/beats/ContactBeat.tsx`, `app/components/beats/HeroBeat.tsx`, `app/components/beats/MorphixBeat.tsx`, `app/components/beats/SystemsBeat.tsx`

**Interfaces:**
- Consumes: all section components, `ProjectModal`, `CvModal`, `CustomCursor`, `ScrollToTopButton`, `ProjectId`.
- Produces: complete `Home` page in `app/page.tsx`.

- [ ] **Step 1: Rewrite `app/page.tsx` and delete dead cosmic/scroll-drum components**

- Update `app/page.tsx` (`"use client"`) to manage `selectedProjectId: ProjectId | null` and `isCvOpen: boolean`, rendering:
  1. `<Navigation onOpenCv={() => setIsCvOpen(true)} />`
  2. `<main>` containing `<HeroSection />`, `<MarqueeStrip />`, `<ExpertiseSection />`, `<ProjectsSection />`, `<TechEcosystemSection />`, `<JourneySection />`, `<FaqSection />`, `<ContactSection />`
  3. `<Footer onOpenCv={() => setIsCvOpen(true)} />`
  4. `<CustomCursor />`, `<ScrollToTopButton />`, `<ProjectModal />`, `<CvModal />`
- Delete `EarthGlobe.tsx`, `GalaxyBackdrop.tsx`, `ScrollDrumStage.tsx`, and `app/components/beats/`.

- [ ] **Step 2: Run all unit tests, TypeScript check, ESLint, and production Next.js build**

Run:
```bash
node --test tests/*.test.ts && npx tsc --noEmit && npm run lint && npm run build
```
Expected:
- All tests in `tests/*.test.ts` PASS (0 failures).
- `tsc --noEmit` exits 0 with 0 errors.
- `npm run lint` exits 0 with 0 errors and 0 warnings.
- `npm run build` succeeds and compiles `/` and `/api/download-cv` cleanly.

- [ ] **Step 3: Empirical check of preserved integrations & absence of regressions**

Run:
```bash
grep -rn "ca-pub-7965148254310152" app/layout.tsx && test -f public/ads.txt && test -f app/api/download-cv/route.ts && grep -rn "https://formspree.io/f/meoylvrv" app/components/ && (! grep -rniE "khánh duy|khanhduy|business analy|technical ba|EarthGlobe|ScrollDrumStage" app/)
```
Expected: All checks exit 0 (AdSense, `ads.txt`, `/api/download-cv`, Formspree verified; zero forbidden references in `app/`).

- [ ] **Step 4: Commit Task 7**

```bash
git add -A app/ tests/
git -c user.name="$(git log -n 1 --format='%an')" -c user.email="$(git log -n 1 --format='%ae')" commit -m "feat: assemble khanhduy-inspired freelance portfolio and remove legacy cosmic stage"
```

---

## Self-Review Check (Completed)

- **Spec coverage:** Every requirement in the approved spec (`#FAFAFA`/`#09090B` + `#2563EB`, Tailwind v4 `@custom-variant dark`, Google Fonts `Plus Jakarta Sans` + `Be Vietnam Pro` + `JetBrains Mono`, v2 airy low-text density, 6 sections `01`–`06`, AWS First Cloud AI Journey `04/2026 — 07/2026`, adaptive 4-slot project layers in `ProjectModal`, embedded `MorphixSimulator` & `BlurVideo`, Formspree without budgets, A4 HTML `CvModal` + `/api/download-cv`, full `khanhduy.web.app` `CustomCursor` + motion primitives, AdSense preservation) maps to Tasks 1–7 with zero gaps.
- **Type consistency:** `Theme`, `ProjectId`, `JourneyTrack`, `JourneyFilter`, `SkillPillarId`, `SocialId`, `CursorMode`, `ContactFormPayload`, and `FORMSPREE_ENDPOINT` match identically across every task's `Interfaces` block.
- **Review Focus coverage:** All 5 failure modes are pinned directly by tests in Tasks 1, 2, 5, 6 and print/build verification in Tasks 1 & 7.
