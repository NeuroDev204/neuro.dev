# Social Heartbeat Dashboard Preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the text-only `social-heartbeat` architecture card and modal header preview with the full, uncropped `2000×758` Social Heartbeat HUTECH dashboard screenshot in a browser-chrome frame matching `greentech` and `morphix`.

**Architecture:** Save the uploaded `2000×758` dashboard screenshot as a static WebP/JPG asset under `public/social-heartbeat-preview.webp`, then update the `"social-heartbeat"` branch in `ProjectsSection.tsx` and `ProjectModal.tsx` to render `next/image` with `object-contain` inside the existing `aspect-[16/10]` (card) and `aspect-[16/8.5]` (modal) frames on a light `#F4F7FA` surface. Keep `translations.ts` copy, stack tags, and `project.layers` untouched.

**Tech Stack:** Next.js 16.0.8 (`next/image`), React 19.2.1, TypeScript 5, Tailwind CSS v4, Node 24 (`node --test`).

**Spec:** [2026-12-18-social-heartbeat-preview-design.md](file:///home/neuro/Documents/neuro.dev/docs/superpowers/specs/2026-12-18-social-heartbeat-preview-design.md)

## Global Constraints

- Display the entire `2000×758` dashboard screenshot uncropped (`object-contain`, never `object-cover`) in both `ProjectsSection.tsx` and `ProjectModal.tsx`.
- Keep card container aspect ratio `aspect-[16/10]` in `ProjectsSection.tsx` and `aspect-[16/8.5]` in `ProjectModal.tsx` so card heights stay aligned with `greentech` and `morphix`.
- Do not modify `social-heartbeat` copy, stack tags, `layers` metadata, or any other project in `app/i18n/translations.ts`.
- Keep all existing `tests/portfolio-data.test.ts` invariants passing (`node --experimental-strip-types --test tests/*.test.ts`).
- Preserve explicit TypeScript parameter and return types on exported functions/components.

## Review Focus

1. **No accidental edge cropping:** Both card and modal must use `object-contain` (not `object-cover`) so the left sidebar and right widgets ("Cơ cấu cảm xúc", "Bài viết mới nhất") remain completely visible.
2. **Dark-mode contrast and blending:** The container behind the screenshot must stay light (`bg-[#F4F7FA]`) in both light and dark themes so the top/bottom letterbox blends with the light dashboard UI instead of creating harsh dark bars.
3. **Asset exists and matches `next/image` path:** `public/social-heartbeat-preview.webp` must exist on disk, retain the full `2000×758` framing, and match the `src` attribute in both components.
4. **Desktop horizontal scroll & modal integrity:** Updating the `social-heartbeat` card must preserve uniform card height in `ProjectsSection.tsx` and keep `project.layers` visible below the preview in `ProjectModal.tsx`.
5. **No regressions in typecheck, lint, unit tests, or production build:** `tsc --noEmit`, `npm run lint`, `node --experimental-strip-types --test tests/*.test.ts`, and `npm run build` must all pass cleanly.

---

## File Structure

- Create: `public/social-heartbeat-preview.webp` (or `.jpg` fallback if WebP encoder unavailable — full `2000×758` uncropped dashboard screenshot)
- Modify: `app/components/ProjectsSection.tsx:127-153` (`case "social-heartbeat"` visual block)
- Modify: `app/components/ProjectModal.tsx:96-140` (`social-heartbeat` preview image branch)
- Create/Modify: `tests/portfolio-data.test.ts` (assert `public/social-heartbeat-preview.*` exists on disk and both components reference it with `object-contain`)

---

### Task 1: Add Social Heartbeat Dashboard Screenshot Asset

**Files:**
- Create: `public/social-heartbeat-preview.webp`

- [ ] **Step 1: Convert/copy the uploaded `2000×758` screenshot into `public/social-heartbeat-preview.webp`**

Run via Python Pillow preserving exact `2000×758` dimensions without cropping (`quality=90`):
```bash
python3 -c '
from PIL import Image
im = Image.open("/home/neuro/.gemini/antigravity-cli/brain/9ba9c7b8-e25a-4f94-a209-25287ce19200/.user_uploaded/uploaded_media_1797554786375.jpg")
im.save("public/social-heartbeat-preview.webp", "WEBP", quality=90)
'
```

- [ ] **Step 2: Verify output file exists and retains `2000×758` dimensions**

Run: `python3 -c 'from PIL import Image; print(Image.open("public/social-heartbeat-preview.webp").size)'`
Expected: `(2000, 758)`

- [ ] **Step 3: Commit asset**

```bash
git add public/social-heartbeat-preview.webp docs/superpowers/specs/2026-12-18-social-heartbeat-preview-design.md docs/superpowers/plans/2026-12-18-social-heartbeat-preview.md
git commit -m "docs: add Social Heartbeat preview spec, plan, and screenshot asset"
```

---

### Task 2: Render Uncropped Social Heartbeat Preview in Card & Modal with Regression Test

**Files:**
- Modify: `app/components/ProjectsSection.tsx:127-153`
- Modify: `app/components/ProjectModal.tsx:96-140`
- Test: `tests/portfolio-data.test.ts`

- [ ] **Step 1: Write the failing test in `tests/portfolio-data.test.ts`**

Add a test verifying the asset exists at `public/social-heartbeat-preview.webp` and both `app/components/ProjectsSection.tsx` and `app/components/ProjectModal.tsx` reference `/social-heartbeat-preview.webp` with `object-contain`:
```ts
test("social-heartbeat uses uncropped dashboard preview asset in card and modal", () => {
    const publicAsset = path.resolve("public/social-heartbeat-preview.webp");
    assert.equal(fs.existsSync(publicAsset), true);

    const cardSource = fs.readFileSync(path.resolve("app/components/ProjectsSection.tsx"), "utf8");
    const modalSource = fs.readFileSync(path.resolve("app/components/ProjectModal.tsx"), "utf8");

    assert.match(cardSource, /src="\/social-heartbeat-preview\.webp"/);
    assert.match(cardSource, /social-heartbeat[\s\S]*object-contain/);
    assert.match(modalSource, /\/social-heartbeat-preview\.webp/);
    assert.match(modalSource, /object-contain/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --experimental-strip-types --test tests/portfolio-data.test.ts`
Expected: FAIL because `ProjectsSection.tsx` and `ProjectModal.tsx` do not yet reference `/social-heartbeat-preview.webp`.

- [ ] **Step 3: Update `case "social-heartbeat"` in `app/components/ProjectsSection.tsx`**

Replace the 4-row monospace box with the browser-chrome header (`3` dots + `social-heartbeat · event-driven` + `RabbitMQ` badge) and an `aspect-[16/10] w-full bg-[#F4F7FA]` container rendering `<Image src="/social-heartbeat-preview.webp" alt="Social Heartbeat Dashboard" fill sizes="(max-width: 1024px) 100vw, 440px" className="object-contain" />`.

- [ ] **Step 4: Update `"social-heartbeat"` preview in `app/components/ProjectModal.tsx`**

Include `"social-heartbeat"` in the image preview conditional (mapping to `"/social-heartbeat-preview.webp"`), using `aspect-[16/8.5] w-full bg-[#F4F7FA]` when `project.id === "social-heartbeat"` with `object-contain` (keeping `object-cover object-top` for the other 4 projects), and remove the obsolete 4-column `social-heartbeat` fallback block while leaving `project.layers` intact below.

- [ ] **Step 5: Run tests, typecheck, lint, and build**

Run:
```bash
node --experimental-strip-types --test tests/*.test.ts && npx tsc --noEmit && npm run lint && npm run build
```
Expected: All unit tests pass, 0 TypeScript errors, 0 ESLint errors, and `next build` exits with code 0.

- [ ] **Step 6: Visually verify at `http://localhost:3000` and commit**

Check the Social Heartbeat card and modal in both light and dark modes on the running dev server, then commit:
```bash
git add app/components/ProjectsSection.tsx app/components/ProjectModal.tsx tests/portfolio-data.test.ts
git commit -m "feat: add uncropped Social Heartbeat dashboard preview to card and modal"
```
