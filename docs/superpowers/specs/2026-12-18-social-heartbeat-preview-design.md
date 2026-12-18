# Social Heartbeat Dashboard Preview — Short Design

- **Date:** 2026-12-18
- **Status:** Approved
- **Size:** Small change

## Intent & Why
Replace the text-only architecture card on the `social-heartbeat` project with the real Social Heartbeat HUTECH dashboard screenshot (`2000×758`) so visitors immediately see the live product UI, consistent with `greentech` and `morphix`.

## Goals, Non-Goals & Anti-Goals
- **Goals:** Show the full, uncropped Social Heartbeat dashboard screenshot in both the project card (`ProjectsSection.tsx`) and project detail modal (`ProjectModal.tsx`), matching the existing browser-window chrome used by `greentech` and `morphix`.
- **Non-Goals:** Changing `social-heartbeat` copy, stack tags, `layers` metadata in `translations.ts`, or altering any other project card.
- **Anti-Goals:** Cropping off the left sidebar or right-hand widgets ("Bài viết mới nhất", "Cơ cấu cảm xúc") just to fill a 16:10 box, or breaking card height alignment on the horizontal desktop scroll track.

## Constraints
- Source screenshot is `2000×758` (~2.64:1 ultra-wide aspect ratio), much wider than the `16:10` card frame and `16:8.5` modal frame.
- `ProjectModal.tsx` already renders the 4 architecture layers (`project.layers`) directly below the preview area, so replacing the 4-box diagram in the preview header will not lose architecture details.
- Existing `tests/portfolio-data.test.ts` invariants (project IDs/order, 4 layers per project, bilingual VI/EN) must remain intact.

## Approaches Considered
1. **Browser-frame `16:10` / `16:8.5` with `object-contain` (Picked):** Use the same browser-chrome header (`3 traffic lights` + title + `RabbitMQ` badge) as `greentech` and `morphix`, keeping `aspect-[16/10]` in `ProjectsSection.tsx` and `aspect-[16/8.5]` in `ProjectModal.tsx` with `object-contain` on a light surface matching the screenshot edge.
   - *Trade-off:* Minor top/bottom padding inside the frame, in exchange for 100% uncropped UI visibility and uniform card height in the horizontal scroll track.
2. **Exact `aspect-[2000/758]` frame + pipeline strip below on card:** Fit the image edge-to-edge in a ~2.64:1 box and add a compact pipeline strip underneath to balance card height.
   - *Trade-off:* No top/bottom padding, but the preview image becomes noticeably shorter (~160px) and harder to read at card scale.

**Why Approach 1:** User explicitly prioritized showing the whole dashboard uncropped ("ưu tiên lấy trọn vẹn") and Approach 1 keeps visual consistency and card height alignment with `greentech` and `morphix`.

## Decisions
- Add the uploaded screenshot into `public/` as a dedicated Social Heartbeat preview asset.
- Update `case "social-heartbeat"` in `app/components/ProjectsSection.tsx` to use the browser-chrome window header + uncropped `Image` (`object-contain` inside `aspect-[16/10]`).
- Update the `social-heartbeat` branch in `app/components/ProjectModal.tsx` to render the same uncropped `Image` (`object-contain` inside `aspect-[16/8.5]`), keeping `project.layers` right below.

## Left to the Builder
- Choose final static asset format/filename in `public/` (e.g., `public/social-heartbeat-preview.jpg` or `.webp`, retaining full `2000×758` framing).
- Match the container background color behind `object-contain` to the light dashboard outer surface so padding blends naturally in both light and dark themes.
- Set appropriate `alt` text and `sizes` props on `next/image`, and verify via `npm test` / `npm run build` and visual check.
