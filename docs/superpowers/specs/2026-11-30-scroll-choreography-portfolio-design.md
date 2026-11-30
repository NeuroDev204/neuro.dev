# Full-Bleed Scroll Choreography Portfolio — Design Specification

- **Date:** 2026-11-30
- **Status:** Approved (user replied "duyệt" on 2026-11-30)
- **Supersedes:** `docs/superpowers/specs/2026-11-30-light-studio-portfolio-redesign-design.md`
- **Visual Reference Approved:** `.superpowers/brainstorm/1474280-1796019934/content/fullbleed-scroll-v3.html` + `https://www.tasteskill.dev/` ambient craft

---

## 1. Intent & The Why

Redesign Pham Van Sy's (`neuro`) portfolio on `neuro.io.vn` into an **edge-to-edge, full-viewport scroll choreography** ("scroll-driven stepper without visible step numbers/labels") inspired by `https://www.tasteskill.dev/`.

The goal is twofold:
1. **Focus the reader's attention on one clear story beat at a time** — eliminating visual fatigue from seeing all sections stacked simultaneously, while keeping zero explicit `"Step 1 / Step 2"` wizard chrome.
2. **Spread elements organically across the entire viewport with rich, responsive motion** — no single giant bounding card wrapping the screen; instead, typography, portraits, interactive product windows, badges, and ambient geometric rings glide and morph directly across a full-bleed luminous canvas as the visitor scrolls.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Full-Bleed Edge-to-Edge Scroll Stage (Desktop `min-width: 1024px` & `min-height: 720px`):**
  - A `540vh` scroll runway (`#runway`) drives a full-screen sticky stage (`h-dvh`, `w-full`) across **6 seamless story beats** without wrapping each beat in a giant outer card (plus a clean `<footer>` directly below `#runway`):
    1. **Intro & Credentials (`Beat 0`):** Positioning headline, AIDT HUTECH AI Engineer role, HUTECH B.S. (Outstanding Student 24–25), Amethyst Medical background, Ho Chi Minh City · EN & VI, 3 benchmark metrics, CTAs (`Explore work ↓`, `Download CV ↓`), Core Production Stack chips, and floating HUTECH portrait (`/profile.webp`) with floating credential + quick links (`GitHub`, `LinkedIn`, `Morphix`).
    2. **Morphix (`Beat 1`):** Left narrative + metrics + CTAs (`Visit site ↗`, `Source ↗`) with Morphix SVG logo; right floating interactive `MorphixSimulator` (3 sample files, 9 actions, instant completion toast, EN/VI preserved by index).
    3. **Blur (`Beat 2`):** Left narrative + metrics + animated 4-step Kafka/ONNX pipeline packet flow + `Source ↗` with `blur.webp` logo; right floating Blur window playing real `Blur_Demo.webm`/`mp4` video.
    4. **Neuro Ecommerce API & Coral Audio (`Beat 3`):** Left narrative introducing backend concurrency & low-latency Linux desktop engineering; right floating twin showcase cards (`ecommerce.jpg` + HTTP endpoint inspector with `LOCKED` flash-sale highlight, and `coral.svg` + animated DSP EQ frequency bars).
    5. **Capabilities & Process (`Beat 4`):** Left Capabilities rows (`Production AI & NLP`, `Event-Driven Backends`, `End-to-End Products & Native Tools` with full descriptions and tech pills); right 4-step Process cards (`Written spec first`, `Weekly working demos`, `Benchmarked & tested`, `Production ready` with full descriptions).
    6. **Contact (`Beat 5`):** Left pitch, direct email (`phamvansy204@gmail.com`), `Download CV ↓`, GitHub/LinkedIn links; right floating Formspree Contact form (`Name`, `Email`, 5 purpose chips including `Full-time Role` & `Collaboration`, optional `Budget` & `Timeline`, `Details`, `Send message →`).
- **Rich Multi-Layer Motion (`motion` + CSS/RAF Scroll Engine):**
  - Install `motion` (`14.x`, React 19 compatible) and wrap the app in `<MotionConfig reducedMotion="user">`.
  - Scroll-linked transforms (`useScroll` + `useSpring` + `useTransform`): continuous `2px` progress hairline beneath the sticky header, continuous parallax translation of the background architectural grid and concentric TasteSkill-style rings, subtle background radial gradient mood shifts per beat (`tone-0` through `tone-5`), and multi-directional spring entrances/exits (`fly-left`, `fly-right`, `fly-up`, staggered children) when advancing between beats.
  - Continuous micro-animations: floating portrait badge (`y` gentle bob), live status dot pulse, animated Blur pipeline packet (`pipeline-packet`), Coral DSP animated `.eq-bar` equalizer, `layoutId` sliding active pill in the header navigation, Morphix simulator `layoutId` active action highlight + animated toast, interactive hover lifts, and button press scales.
- **Accessible Responsive Fallback (`< 1024px` width OR `< 720px` height OR `prefers-reduced-motion: reduce)`):**
  - Falls back cleanly to a stacked vertical scroll flow where every beat + footer renders sequentially with `motion` `whileInView` staggered reveals and zero clipped content or nested scrollbars.
- **Direct Navigation & Keyboard Focus:**
  - Clicking header links (`Intro`, `Morphix`, `Blur`, `Systems`, `Capabilities`, `Contact`) smoothly scrolls the window to the exact runway offset of that beat on desktop, or scrolls directly to the section on mobile.
  - Each beat stays in the tab order (no `inert`), with `onFocusCapture` automatically scrolling the runway to any beat receiving keyboard focus so Tab navigation never gets stuck off-screen.

### Non-Goals
- No explicit `"Step 1 / 6"`, `"Next →"`, or wizard tabs.
- No single big card wrapping the whole viewport (`slide` card rejected by user).
- No dark mode toggle (bright warm-light editorial + teal accent `#0f766e` matching `tasteskill.dev` warmth & `morphix.neuro.io.vn` clarity).
- No blog, CMS, or public pricing tables.

### Anti-Goals
- Cramping Capabilities + Process + Footer + full Contact form into one overflowing `100dvh` beat.
- Blocking keyboard Tab access to beats via `inert` or breaking `Focus -> Scroll` sync.
- Breaking existing production integrations: EN/VI bidirectional compile-time symmetry (`DeepWiden` + `AssertExact` in `translations.ts`), Formspree (`https://formspree.io/f/meoylvrv` with English payload mapping), `/api/download-cv`, Google AdSense `<script>` (`ca-pub-7965148254310152`) in `app/layout.tsx`, `public/ads.txt`.
- Changing or regenerating the authentic portrait (`public/profile.webp`, `1000×934` bilateral-deblocked original).

---

## 3. Constraints

- **Stack:** Next.js `16.0.8`, React `19.2.1`, TypeScript `5`, Tailwind CSS `v4`, `react-icons/lu`, `motion` (`^14.14.0`), `Geist` + `Geist_Mono` fonts.
- **Branch:** Continue on `feat/light-studio-redesign` (current HEAD `2741207`), keeping `.superpowers/` and `.agents/` gitignored.
- **Verified Assets Already Present:**
  - `public/profile.webp` (`1000×934` deblocked authentic HUTECH portrait)
  - `public/logos/morphix.svg`, `public/blur.webp`, `public/ecommerce.jpg`, `public/logos/coral.svg`
  - `public/Blur_Demo.webm`, `public/Blur_Demo.mp4`, `public/blur-demo-poster.webp`
  - `public/cv.pdf`, `public/ads.txt`, `public/favicon.png`
- **Verified Facts (Do Not Fabricate):**
  - Pham Van Sy (`neuro`), Ho Chi Minh City (GMT+7), English & Vietnamese.
  - Graduated B.S. in Software Engineering, HUTECH (Outstanding Student 2024–2025).
  - Current Role: **AI Engineer** at **Institute of Artificial Intelligence & Digital Transformation (AIDT) — HUTECH** (*Viện Trí tuệ Nhân tạo & Chuyển đổi số (AIDT) — HUTECH*).
  - Previous: **Backend Intern** at **Amethyst Medical Vietnam**.
  - Projects: Morphix (`morphix.neuro.io.vn`, `NeuroDev204/morphix`, v0.1.7, Rust, GPL-3.0, `<15 ms`, `~28 MB` RAM, `30+` formats, `0 byte` cloud), Blur (`NeuroDev204/Blur`, PhoBERT ONNX `24 ms`, `1.48×`, `5` microservices, `3:24` demo), Neuro Ecommerce API (`NeuroDev204/Neuro_Ecommerce_Backend`), Coral (`NeuroDev204/coral`, AGPL-3 FxSound Linux port).
- **Keyboard & Reduced Motion:**
  - Focus capture inside any beat automatically activates and scrolls to that beat on desktop.
  - `<MotionConfig reducedMotion="user">` + `@media (prefers-reduced-motion: reduce)` disable continuous/parallax animations cleanly.

---

## 4. Approaches Considered

| Approach | Summary | Tradeoffs |
|---|---|---|
| **1 + 2 Hybrid: `motion` (`useScroll`, `useTransform`, `useSpring`, `AnimatePresence`, `layoutId`) + CSS/RAF Ambient Layers** *(Picked)* | Install `motion` (`14.14.0`), drive the full-bleed `540vh` scroll runway + spring chapter transitions + staggered entrances + `layoutId` nav/action pills with `motion/react`, paired with GPU-composited CSS `@keyframes` for background rings, Blur packet, Coral EQ, and live indicators. | Richest tactile animation quality with React 19 native hooks and declarative reduced-motion support; adds ~35–45 KB gzipped client JS (`motion`). |
| **1 Only: Custom CSS + RAF Scroll-Progress Engine** | Hand-roll `requestAnimationFrame` lerp + CSS custom properties with zero extra dependencies. | Lightest bundle (~0 KB extra), but lacks spring physics, `layoutId` shared element transitions, and `AnimatePresence` exit choreography. |
| **3: GSAP `ScrollTrigger`** | Imperative GSAP timeline scrubbed by scroll. | Powerful scrubbing, but imperative DOM mutations fight React EN ↔ VI re-renders and add larger bundle weight. |

**Decision:** User selected **1 + 2 Hybrid** ("1 + 2 lảm nhiều animation vào").

---

## 5. Builder Calls (Settled Minor / Structural Details)

1. **6 Beats (`540vh`) + Separate `<footer>` below `#runway`:** Separating `Capabilities & Process` (Beat 4) from `Contact` (Beat 5) and placing `<footer>` directly below `#runway` prevents vertical overflow inside `h-dvh` (`>= 720px`) while preserving every existing credential, stack pill, description, and CV button.
2. **Focus-Sync Instead of `inert` on Desktop Beats:** Keeping inactive beats focusable (no `inert`) and scrolling the runway to any beat receiving `onFocusCapture` preserves keyboard Tab and screen-reader traversal across the full portfolio.
3. **Desktop Sticky Cutoff (`min-width: 1024px && min-height: 720px`):** Short laptop/split windows `< 720px` tall automatically render the stacked vertical flow so the Formspree form and Morphix simulator are never clipped.

---

## 6. Architecture & Motion Choreography Specification

### 6.1 Visual System (`app/globals.css`)
- **Warm Editorial Light Ground (`tasteskill.dev`-inspired):**
  - Base `#faf8f5`, surface `#ffffff`, sunk `#f3efe9`, ink `#140f0c`, secondary `#4a423d`, muted `#786e67`, hairline border `rgba(20, 15, 12, 0.09)`.
  - Teal accent `#0f766e` (`--accent`), bright `#14b8a6`, soft `#f0fdfa`, border `#99f6e4`.
  - Subtle per-beat atmospheric radial washes (`tone-0` through `tone-5`) cross-fading smoothly across the full `100vw × 100dvh` canvas.
- **Full-Bleed Ambient Canvas:**
  - Architectural hairline grid (`56px × 56px`) + TasteSkill-inspired concentric hairline rings behind the focal zone, translating smoothly via `useTransform(smoothProgress, [0, 1], [0, -100])`.

### 6.2 Global Header (`Navigation.tsx`) & Footer (`Footer.tsx`)
- Header: Edge-to-edge translucent bar (`backdrop-blur-md bg-[#faf8f5]/82 border-b border-line`) with a `2px` scroll progress bar (`motion.div` with `scaleX: smoothProgress`).
- Center pill nav (`hidden md:flex`): 6 beat jump buttons (`Intro`, `Morphix`, `Blur`, `Systems`, `Capabilities`, `Contact` in EN; `Giới thiệu`, `Morphix`, `Blur`, `Hệ thống`, `Năng lực`, `Liên hệ` in VI) with `motion.span layoutId="nav-pill"`. (At `md: 768px`, ensure compact spacing + `whitespace-nowrap` so zero horizontal overflow.)
- Right controls: `CV.pdf` (`/api/download-cv`), `EN | VI` toggle, primary `Start a project` button jumping to beat 5 (`Contact`), plus mobile drawer (`md:hidden`).
- Footer (`<footer>` directly below `#runway`): `© {year} Pham Van Sy (neuro)`, GitHub, LinkedIn, Morphix, `Top ↑`.

### 6.3 Full-Bleed Scroll Runway (`ScrollStage.tsx`)
- **Desktop (`min-width: 1024px && min-height: 720px && !prefersReducedMotion`):**
  - `<section ref={runwayRef} className="relative h-[540vh]">` wrapping `<div className="sticky top-0 h-dvh w-full overflow-hidden">`.
  - `useScroll` + `useSpring` computes active beat `0..5`, updates ambient canvas tone + parallax rings, and animates beats via `motion.div` multi-directional transitions (`opacity`, `y`, `scale`, staggered child entrances).
  - `onFocusCapture` on each beat container scrolls to that beat if not currently active.
  - Bottom floating 6-dot progress indicator (`hidden lg:flex`, no "Step" text) lets users click any dot to jump cleanly.
- **Vertical Fallback (`< 1024px || < 720px || prefersReducedMotion`):**
  - Renders all 6 beats sequentially (`py-14 sm:py-16`) with `motion` `whileInView` (`viewport={{ once: true, amount: 0.2 }}`) staggered reveals and zero clipping.

### 6.4 The 6 Beats (Floating Directly on Full-Bleed Canvas — No Outer Big Card)
1. **Beat 0 — Intro & Credentials (`HeroBeat`):**
   - Left: Availability badge with pulsing dot, bold `<h1>`, AIDT HUTECH intro, `Explore work ↓` + `Download CV ↓` pills, 3 benchmark metrics (`< 15 ms`, `24 ms`, `5 services`), Core Production Stack chips.
   - Right: Floating HUTECH portrait (`/profile.webp`, `1000×934`, `rounded-3xl`), floating bottom-left credential badge (`AI Engineer · AIDT, HUTECH · HUTECH B.S. (Outstanding Student 24–25) · Amethyst Medical · Ho Chi Minh City · EN & VI`), plus floating `GitHub`, `LinkedIn`, `Morphix` quick pills.
2. **Beat 1 — Morphix (`MorphixBeat`):**
   - Left: `morphix.svg` logo, `Live · v0.1.7 · Rust` pill, headline, description, 2 check highlights, stats (`<15 ms`, `~28 MB` RAM, `30+` formats), `Visit site ↗` + `Source ↗`.
   - Right: Floating `<MorphixSimulator />` enhanced with `motion` `layoutId` active action highlight and animated completion toast.
3. **Beat 2 — Blur (`BlurBeat`):**
   - Left: `blur.webp` logo, `Case Study · 2025` pill, headline, description, animated 4-step Kafka/ONNX pipeline (`pipeline-packet`), stats (`24 ms`, `1.48×`, `5` microservices), `Source ↗`.
   - Right: Floating macOS window playing `<BlurVideo />` (`Blur_Demo.webm`/`mp4`, `blur-demo-poster.webp`).
4. **Beat 3 — Neuro Ecommerce API & Coral Audio (`SystemsBeat`):**
   - Left: `Backend & Systems Lab` kicker, headline, description of concurrency-safe backend + low-latency Linux desktop engineering.
   - Right: Twin staggered floating cards (`ecommerce.jpg` + HTTP endpoint inspector with pulsing `POST /flash-sale · LOCKED`; `coral.svg` + animated `.eq-bar` 9-band DSP equalizer).
5. **Beat 4 — Capabilities & Process (`CapabilitiesBeat`):**
   - Left: `Capabilities` eyebrow, heading, and 3 detailed rows (`Production AI & NLP`, `Event-Driven Backends`, `End-to-End Products & Native Tools` with full descriptions + tech chips).
   - Right: `How I Work` eyebrow, heading, and 2×2 Process cards (`Written spec first`, `Weekly working demos`, `Benchmarked & tested`, `Production ready` with full descriptions).
6. **Beat 5 — Contact (`ContactBeat`):**
   - Left: `Contact` eyebrow, heading, full intro paragraph, direct email (`phamvansy204@gmail.com`), `Download CV ↓`, GitHub, LinkedIn.
   - Right: Floating Formspree Contact form (`Name`, `Email`, 5 purpose chips including `Full-time Role` & `Collaboration`, optional `Budget` & `Timeline`, `Details`, `Send message →`).

---

## 7. Verification Plan

1. Install `motion` (`npm install motion`) and configure `<MotionConfig reducedMotion="user">` in `app/providers.tsx`.
2. Implement `globals.css`, `translations.ts` (preserving strict `DeepWiden` + `AssertExact` EN/VI symmetry), `Navigation.tsx`, `ScrollStage.tsx`, the 6 beats, `MorphixSimulator.tsx`, `BlurVideo.tsx`, `Contact.tsx`, and `Footer.tsx`.
3. Verify `npx tsc --noEmit`, `npm run lint`, and `npm run build` exit `0`.
4. Audit in Microsoft Edge across `390px`, `768px`, `1024px` (`1024×768`), `1440px` (`1440×900`), `1920px` (`1920×1080`), plus short-viewport fallback (`1440×620`): verify zero horizontal overflow, smooth scrolling across all 6 beats, `onFocusCapture` keyboard Tab sync, Morphix EN/VI index preservation, Blur video mount, Contact 5 purpose chips, AdSense SSR, and `/api/download-cv`.

---

## 8. Left to the Builder

- Exact component file decomposition under `app/components/` (`ScrollStage.tsx` + `beats/*` or reusing `Hero.tsx`, `Work.tsx`, `Services.tsx`, `Process.tsx`, `Contact.tsx`).
- Exact `motion` spring constants (`stiffness`, `damping`, stagger delays) and gradient alpha tuning so every beat maintains `>= 4.5:1` text contrast.
