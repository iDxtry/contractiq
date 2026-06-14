# Design System: ContractIQ

## 1. Visual theme and atmosphere
ContractIQ uses premium utilitarian minimalism for a serious contract operations product. The interface should feel like a calm legal workspace, with warm monochrome surfaces, exact typography, restrained contrast, and asymmetric editorial composition. The public pages may experiment with offset grids and layered product artifacts. The dashboard remains efficient, quiet, and scan-first.

Framework dials:
- DESIGN_VARIANCE: 7
- MOTION_INTENSITY: 6
- VISUAL_DENSITY: 5

## 2. Color palette and roles
- **Warm canvas** (#F7F6F2): Primary app and public page background.
- **Paper surface** (#FFFFFF): Focus panels, login forms, and important content surfaces.
- **Soft surface** (#F1EFE8): Secondary panels and subtle section contrast.
- **Charcoal ink** (#171717): Primary text and primary action fill.
- **Muted stone** (#6F6A60): Supporting copy, metadata, and helper labels.
- **Fine rule** (#E6E1D8): Borders, dividers, table lines, and input strokes.
- **Cobalt proof** (#275EFE): Single accent for primary actions, links, active states, and focus rings.
- **Pale blue** (#E6F0FF): Low-intensity accent surface.
- **Pale green** (#EAF4EC): Low-risk semantic surface.
- **Pale red** (#F8E8E8): High-risk semantic surface.
- **Pale yellow** (#F8F0D9): Warning semantic surface.

## 3. Typography rules
- **Display and UI:** Geist Sans through `next/font`, with tight tracking for display text and balanced wrapping.
- **Data and metadata:** Geist Mono for dates, counts, scores, and compact labels.
- Body copy should stay under 65 characters where possible, with relaxed leading.
- Use weight 500 and 600 for hierarchy before increasing size.
- No Inter, no generic serif, no pure black.

## 4. Component styling
- **Buttons:** 6px radius, no glow, active press at `translateY(1px)` or scale `0.98`, visible focus ring in Cobalt proof.
- **Cards and panels:** 8px to 12px radius, 1px Fine rule border, minimal shadow only when a panel must lift above the canvas.
- **Tables:** Calm row rhythm, tabular numbers, clear row actions, no dense visual chrome.
- **Badges:** Small, soft rectangles. Avoid large pill shapes except compact status tags.
- **Inputs:** Label above input, helper/error below, focus ring in Cobalt proof.
- **Empty states:** Composed panels with next action visible.

## 5. Layout principles
- Public home uses an asymmetric two-column hero, offset product artifacts, and mixed bento sections. No centered hero.
- Dashboard uses a top command bar plus compact side navigation on desktop and horizontal navigation on mobile.
- Multi-column layouts must collapse to a single column below 768px.
- Use CSS grid for asymmetric layouts. Avoid generic three equal feature-card rows.
- Keep whitespace intentional: generous public sections, balanced dashboard density.

## 6. Motion and interaction
- Canonical GSAP skeleton: client-only motion setup, `gsap.context`, reveal elements marked with `data-reveal`, and cleanup on unmount.
- Motion should use only transform and opacity.
- Scroll reveal: opacity 0 to 1, y 18 to 0, 700ms equivalent easing.
- Interactive elements use subtle hover translation, active press, and no distracting loops.
- Respect `prefers-reduced-motion`.

## 7. Banned patterns
- No emojis.
- No em dash in visible copy.
- No AI-purple gradients or neon glows.
- No Inter.
- No pure black.
- No generic three-card feature rows.
- No fabricated metrics.
- No generic placeholder names.
- No text truncation for legal clause excerpts.
- No circular spinners where a skeleton or inline state works.
