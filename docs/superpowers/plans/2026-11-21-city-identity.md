# City Identity Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the elevate microsite its own "City" identity: original headline over an animated Aveiro skyline, a Milestones "street" grouped by phase, skyline page headers, features as floors, and removal of template-style motion.

**Architecture:** Pure, unit-tested geometry/derivation functions live in `src/lib/` (skyline layout, milestone street, hero scroll phases, floor labels). Thin React components render them as SVG/markup and drive scroll animation through refs (no React re-render on scroll), following the pattern of `src/components/Elevator.tsx`. Content stays in `src/data/site.ts`.

**Tech Stack:** Vite 8, React 19, TypeScript 6, Tailwind CSS 4 (`@theme` in `src/index.css`), React Router 7 (`HashRouter`), lucide-react. New **dev** dependency: `vitest` (tests only; spec forbids new *runtime* deps).

**Spec:** `docs/superpowers/specs/2026-11-21-city-identity-design.md`

## Global Constraints

- No new runtime dependencies. Animations = CSS + hand-written rAF/scroll code.
- Animate only `transform` / `opacity`; never `transition: all`.
- `prefers-reduced-motion: reduce` → final state shown, hero not pinned.
- Light and dark mode (`.dark` class) both styled.
- Must work at 390, 768, 1024, 1440 px; no horizontal page scroll (Milestones street may scroll inside its own container on mobile).
- Colours: petrol `#0f4c5c`, accent `#ffc857`, deep `#092e40` family. No violet/lavender, no purple-blue gradients, no glow blobs, no glassmorphism.
- Font: Outfit everywhere (`font-display` token maps to Outfit); headings `text-wrap: balance`.
- No invented figures/numbers in the skyline or anywhere.
- Site language English. `HashRouter`, `base: './'`, deploy workflow unchanged.
- No elevator illustration in the hero (team decision 2026-11-21).
- Each task ends with `npm run build` and `npm run lint` passing and the site deployable.
- Phases 1–3 (Tasks 1–5) are must-have for 15/12/2026.

## Review Focus

1. **Returning to Home via navigation or back button** → skyline animation replays cleanly or shows final state; never stuck half-drawn. Task 4 visual check.
2. **Very wide (1920+) or narrow (320) screens** → skyline fills the width, no horizontal scroll. Task 4/9 checks.
3. **Milestones data edge cases**: all milestones done (M4 unhidden, M5–M8 hidden), a phase with zero milestones, placeholder name/date → "To be announced". Tests in Task 2.
4. **Keyboard users on the Milestones street**: done buildings are focusable links with visible focus; next/future are not focusable but readable by screen readers. Task 5 check.
5. **Light mode**: every new surface (sky, skyline, street, headers) legible with contrast ≥ 4.5:1 for text. Task 9 audit + screenshots.

---

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/skyline.ts` (new) | `layoutSkyline()` — deterministic building geometry |
| `src/lib/street.ts` (new) | `buildStreet()` — milestones → districts/buildings with states |
| `src/lib/heroPhases.ts` (new) | `heroPhases()` — scroll progress → zoom/ride/open/fade values |
| `src/lib/floors.ts` (new) | `floorLabels()` — features → top-down labels ending at G |
| `src/lib/*.test.ts` (new) | vitest unit tests for the above |
| `src/components/Skyline.tsx` (new) | SVG skyline; `variant: 'hero' \| 'strip'` |
| `src/components/CityHero.tsx` (new) | pinned hero: skyline, zoom, hand-off to elevator |
| `src/components/Elevator.tsx` (modify) | accepts external progress; ✓ at ground; closed doors at start |
| `src/components/MilestoneStreet.tsx` (new) | renders `buildStreet()` output |
| `src/components/FeatureFloors.tsx` (new) | features as floors with lit indicator |
| `src/components/Section.tsx` (modify) | display heading, no amber bar; `PageHeader` with skyline strip |
| `src/pages/Home.tsx`, `Milestones.tsx`, `Minutes.tsx`, `Calendar.tsx`, `Milestone.tsx` (modify) | use new components; drop old motion |
| `src/components/Cards.tsx` (modify) | remove `FeatureCard`; team hover 1.03, no `card-rise` |
| `src/index.css` (modify) | tokens, sky backgrounds, keyframes; delete dead motion CSS |
| `src/data/site.ts` (modify) | hero copy, `Milestone['id']` widened, M5–M8 placeholders |
| `index.html` (modify) | Bricolage Grotesque font link |

---

### Task 1: Tokens, typography and test harness

**Files:**
- Modify: `index.html:10`, `src/index.css:6-20`, `package.json`
- Create: `src/lib/floors.ts`, `src/lib/floors.test.ts`

**Interfaces:**
- Produces: Tailwind tokens `--font-display`, `--color-sky-light`, `--color-sky-night`; utility class `.font-display` usable as `font-display`; `floorLabels(count: number): string[]`.

- [ ] **Step 1: Add vitest.** `npm i -D vitest`; add script `"test": "vitest run"` in `package.json`; add `shots/` to `.gitignore` (screenshot output used by later tasks).
- [ ] **Step 2: Write failing test** `src/lib/floors.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { floorLabels } from './floors'

describe('floorLabels', () => {
  it('counts down to G', () => expect(floorLabels(4)).toEqual(['3', '2', '1', 'G']))
  it('single floor is G', () => expect(floorLabels(1)).toEqual(['G']))
  it('empty', () => expect(floorLabels(0)).toEqual([]))
})
```

- [ ] **Step 3: Run** `npm test` → FAIL (module not found).
- [ ] **Step 4: Implement** `floorLabels(count: number): string[]` in `src/lib/floors.ts`.
- [ ] **Step 5: Run** `npm test` → PASS.
- [ ] **Step 6: Fonts and tokens.** In `index.html` extend the Google Fonts URL with `family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800`. In `@theme` add `--font-display: 'Bricolage Grotesque', var(--font-sans);`, `--color-sky-light: #e6f0f2;`, `--color-sky-night: #061f2b;`. Add a base rule: `h1, h2, h3 { text-wrap: balance; }`.
- [ ] **Step 7: Verify** `npm run build && npm run lint` → both exit 0.
- [ ] **Step 8: Commit** `feat: add display font, sky tokens and vitest`.

---

### Task 2: Milestone data and street derivation

**Files:**
- Modify: `src/data/site.ts:375` (id type), end of `allMilestones` (placeholders)
- Create: `src/lib/street.ts`, `src/lib/street.test.ts`

**Interfaces:**
- Consumes: `Milestone`, `isPlaceholder` from `src/data/site.ts`.
- Produces:

```ts
export type BuildingState = 'done' | 'next' | 'future'
export interface StreetBuilding { milestone: Milestone; state: BuildingState; height: number /* 0..1 */; title: string; date: string }
export interface District { phase: Milestone['phase']; buildings: StreetBuilding[] }
export function buildStreet(milestones: Milestone[]): District[]
```

- [ ] **Step 1: Widen id type** in `Milestone`: `id: string`. Run `npm run build` → still passes.
- [ ] **Step 2: Add placeholders** M5–M8 to `allMilestones`: `id: 'm5'…'m8'`, `code: 'M5'…`, `label: 'Milestone 5'…`, `name: '[M5 NAME]'…`, `phase: 'Transition'`, `summary: '[SUMMARY]'`, `date: '[DATE]'`, `canvaEmbedUrl: '[CANVA EMBED URL]'`, `sections: []`, `hidden: true`.
- [ ] **Step 3: Write failing tests** `src/lib/street.test.ts` using a small factory `ms(code, phase, hidden, name?, date?)`:
  - `groups by phase in RUP order, omitting empty phases`: input M1 Inception, M3 Construction → phases `['Inception','Construction']`.
  - `first hidden is next, later hidden are future`: M1 done, M2 hidden, M3 hidden → states `['done','next','future']`.
  - `all done when nothing hidden`: states all `'done'`.
  - `placeholder name and date render as To be announced`: `name: '[M5 NAME]', date: '[DATE]'` → `title === 'To be announced'`, `date === 'To be announced'`.
  - `heights are deterministic and in [0.45, 1]`: two calls equal; every height within range; not strictly increasing for 8 items.
- [ ] **Step 4: Run** `npm test` → FAIL.
- [ ] **Step 5: Implement** `buildStreet`. Phase order constant `['Inception','Elaboration','Construction','Transition']`. Height from index: `0.45 + ((i * 37) % 55) / 100`.
- [ ] **Step 6: Run** `npm test` → PASS. `npm run build && npm run lint` → 0.
- [ ] **Step 7: Check** navbar dropdown at `http://localhost:5173/#/` lists M5–M8 with "Soon"; `#/milestones/m5` shows 404 page.
- [ ] **Step 8: Commit** `feat: add M5–M8 placeholders and street derivation`.

---

### Task 3: Skyline layout and hero scroll phases

**Files:**
- Create: `src/lib/skyline.ts`, `src/lib/skyline.test.ts`, `src/lib/heroPhases.ts`, `src/lib/heroPhases.test.ts`, `src/components/Skyline.tsx`

**Interfaces:**
- Produces:

```ts
// skyline.ts
export interface Building { x: number; y: number; w: number; h: number; shaftX: number; hero: boolean }
export function layoutSkyline(opts: { width: number; ground: number; maxHeight: number; heroIndex?: number }): Building[]

// heroPhases.ts
export interface HeroPhases { zoom: number; copyOpacity: number; elevatorOpacity: number; ride: number; open: number; endOpacity: number } // all 0..1
export function heroPhases(p: number): HeroPhases

// Skyline.tsx
export function Skyline(props: { variant: 'hero' | 'strip'; heroIndex?: number; className?: string; groupRef?: Ref<SVGGElement> }): JSX.Element
```

- [ ] **Step 1: Write failing tests.**
  - skyline: `fills the width` (last `x + w >= width`), `deterministic` (two calls deep-equal), `hero building is tallest and flagged` (only `heroIndex` has `hero: true`, its `h` > all others), `shaft inside building` (`x < shaftX < x + w`).
  - heroPhases (values copied from spec mockup): `heroPhases(0)` → `zoom 0, copyOpacity 1, elevatorOpacity 0, ride 0, open 0, endOpacity 0`; `heroPhases(1)` → `zoom 1, copyOpacity 0, elevatorOpacity 1, ride 1, open 1, endOpacity 1`; `clamps out-of-range` (`heroPhases(-1)` equals `heroPhases(0)`, `heroPhases(2)` equals `heroPhases(1)`); `monotonic` (for p in steps of 0.05, each field never decreases except `copyOpacity`).
- [ ] **Step 2: Run** `npm test` → FAIL.
- [ ] **Step 3: Implement.** Phase windows: zoom `p∈[0,0.4]` eased in-out; copy fades `p∈[0,0.2]`; elevator fades in `p∈[0.33,0.43]`; ride `p∈[0.45,0.85]` eased; open `p∈[0.88,0.98]`; end `p∈[0.9,1]`. Skyline widths `60 + (i*37 % 50)`, heights `50 + (i*53 % maxHeight)`, gap 6, hero height `maxHeight * 1.1`.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Implement `Skyline.tsx`.** Renders buildings, windows (rows every 18, cols every 14), lit shaft + ✓ per non-hero building. `variant='hero'`: shafts light in sequence via CSS animation `shaft-lit` with `animation-delay` per index (once, on mount). `variant='strip'`: 64px tall, shafts lit statically, ✓ only on the last building with class `header-check`. SVG `aria-hidden="true"`. Theme classes: buildings `fill-petrol/15 stroke-petrol/30` light, `dark:fill-deep-card dark:stroke-deep-line`; lit shaft `fill-accent`.
- [ ] **Step 6: CSS.** Add `@keyframes shaft-lit` (opacity 0.15→1) and `check-pop` (opacity 0, translateY(4px) → none) inside `@media (prefers-reduced-motion: no-preference)`; default state is final.
- [ ] **Step 7: Verify** `npm run build && npm run lint` → 0.
- [ ] **Step 8: Commit** `feat: add skyline layout, hero phases and Skyline component`.

---

### Task 4: City hero (revised 2026-11-21 — no elevator)

> Revised after the team dropped the elevator from the hero. A first version (zoom + elevator, commit b3a2067) was reverted in bc80469.

**Files:**
- Modify: `src/pages/Home.tsx` (hero section), `src/data/site.ts` (`hero.subtitle`), `src/components/Skyline.tsx`, `src/lib/skyline.ts`, `src/lib/skyline.test.ts`, `src/index.css`
- Delete: `src/components/Elevator.tsx`, `src/lib/heroPhases.ts`, `src/lib/heroPhases.test.ts`

**Interfaces:**
- Consumes: `layoutSkyline`, `SKYLINE_GEOMETRY`, `Skyline` (Task 3).
- Produces: `Skyline` props become `{ variant: 'hero' | 'strip'; className?: string }` (no `heroIndex`, no `groupRef`). `Skyline variant="strip"` behaviour for Task 6 is unchanged (`.header-check` on `lastVisibleIndex`).

- [ ] **Step 1: Copy.** `hero.subtitle = 'Information system to manage and inspect municipal elevators, built for the Aveiro City Council.'`. Keep `hero.line1` / `hero.line2` / `hero.cta` and the existing headline markup with `.hero-strike` / `.hero-mark` animations unchanged ("From ~~Paperwork~~ / To **Full Control**").
- [ ] **Step 2: Remove the hero-building concept.** In `skyline.ts` delete `heroBuilding` and hero-index clamping; `layoutSkyline` no longer takes `heroIndex` and never flags a hero (drop `hero` from `Building`). Update `skyline.test.ts`: remove hero tests; keep fill/deterministic/shaft-inside/strip-check tests; add `no building is taller than maxHeight`.
- [ ] **Step 3: Rising shafts.** In `Skyline.tsx` hero variant, every building gets a shaft line that **grows upward from the ground** (CSS `transform: scaleY(0) → scaleY(1)`, `transform-box: fill-box`, `transform-origin: bottom`), staggered 120 ms per building, then its ✓ appears (`check-pop`) when that shaft finishes (delay = shaft delay + shaft duration). Replace the old `shaft-lit` opacity keyframe with `shaft-rise`. Animations only inside `@media (prefers-reduced-motion: no-preference)`; the default is the final state. Plays once on mount.
- [ ] **Step 4: Hero layout in `Home.tsx`.** Remove the elevator column, `heroRef`, the `lg:motion-safe:h-[250vh]` pinning and sticky wrapper. Hero = one screen: `min-h-[calc(100svh-5rem)]`, headline + subtitle + CTA (scrolls to `#features`) in the upper part, `<Skyline variant="hero" />` full-bleed along the bottom edge. Light: `bg-sky-light`; dark: the deep radial night background `dark:bg-[radial-gradient(120%_80%_at_70%_100%,#134f60_0%,#092e40_55%,#061f2b_100%)]`. Headline may use `font-display font-extrabold`; keep the strike/highlight spans.
- [ ] **Step 5: Delete dead code** `Elevator.tsx`, `heroPhases.ts`, `heroPhases.test.ts`, and the `.elevator-door` CSS. `grep -rn "Elevator\|heroPhases\|elevator-door" src` → no matches.
- [ ] **Step 6: Verify** `npm test && npm run build && rtk proxy npm run lint` → 0.
- [ ] **Step 7: Visual check** (Playwright, screenshots in `shots/`): Home at 1440×900 and 390×844, light and dark, at t=0.3 s and t=4 s after load, and with reduced motion. Expected: headline strike/highlight plays; shafts rise one after another and each gets a ✓; Features section starts right below the hero; `document.documentElement.scrollWidth === innerWidth`.
- [ ] **Step 8: Commit** `feat: city skyline hero with original headline`.

---

### Task 5: Milestones street

**Files:**
- Create: `src/components/MilestoneStreet.tsx`
- Modify: `src/pages/Milestones.tsx` (replace card grid), `src/index.css`

**Interfaces:**
- Consumes: `buildStreet`, `District`, `StreetBuilding` (Task 2).

- [ ] **Step 1: Implement `MilestoneStreet({ milestones }: { milestones: Milestone[] })`.** Each district: buildings bottom-aligned on a ground line, phase name under the group (`text-xs uppercase tracking-widest`). Building height `height * 18rem`, width `7rem`. States:
  - `done`: `<Link to={/milestones/${id}}>`, solid building, lit amber shaft, ✓ above, code + title + date below; focus ring via global `:focus-visible`; hover lift `-translate-y-0.5`.
  - `next`: `<div>` dashed outline, unlit shaft, code + title + "Presentation on {date}".
  - `future`: `<div>` faded silhouette (`opacity-40`), code + title.
  - Non-link buildings get `aria-label="{label}: {title}, {state === 'next' ? 'next milestone' : 'planned'}"`.
- [ ] **Step 2: Layout.** Desktop: `flex flex-wrap gap-x-12 gap-y-16` across districts. Below `sm`: container `overflow-x-auto overscroll-x-contain` with `flex-nowrap`. Shafts of `done` buildings play `shaft-lit` once on mount with 120 ms stagger (motion-safe only).
- [ ] **Step 3: Replace** `Milestones.tsx` body with `<MilestoneStreet milestones={allMilestones} />`; remove `cardBase`, `CardContent`, staggered `hero-rise`.
- [ ] **Step 4: Verify build/lint/test** → 0.
- [ ] **Step 5: Manual check:** screenshots at 1440 and 390, light/dark; Tab through: only M1–M3 (and M4 once unhidden) receive focus; temporarily set M4 `hidden: false` and confirm M5 becomes `next`, then revert.
- [ ] **Step 6: Commit** `feat: milestones street grouped by phase`.

---

### Task 6: Page header and section headings

**Files:**
- Modify: `src/components/Section.tsx:21-45`, `src/pages/Milestone.tsx:148-151`

**Interfaces:**
- Consumes: `Skyline variant="strip"` (Task 3).
- Produces: unchanged `PageHeader({ title, intro })` and `Section` props.

- [ ] **Step 1:** `Section` title: `font-display text-3xl font-extrabold tracking-tight sm:text-4xl`, remove the `h-1 w-12` amber span. Eyebrow unchanged.
- [ ] **Step 2:** `PageHeader`: title `font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.035em]`; remove amber bar; add `<Skyline variant="strip" />` full-bleed at the bottom of the header; `.header-check` plays `check-pop` once (motion-safe).
- [ ] **Step 3:** `Milestone.tsx:150`: remove the `h-1 w-10` amber span; heading gets `font-display`.
- [ ] **Step 4: Verify build/lint/test** → 0; screenshot `#/minutes` and `#/milestones/m3` at 1440 light/dark.
- [ ] **Step 5: Commit** `feat: skyline page header and display headings`.

---

### Task 7: Features as floors

**Files:**
- Create: `src/components/FeatureFloors.tsx`
- Modify: `src/pages/Home.tsx` (features section), `src/components/Cards.tsx` (delete `FeatureCard`)

**Interfaces:**
- Consumes: `floorLabels` (Task 1), `features` from `site.ts`.

- [ ] **Step 1: Implement `FeatureFloors({ features }: { features: Feature[] })`.** Ordered list in `features` order; each row: floor label in a round "button" (`font-display`, `size-12`, border petrol), title (`font-display text-2xl`), description (body). A vertical shaft line runs through the labels. The floor whose centre is closest to viewport centre gets `data-active` → label border/text accent + ring; computed in one passive scroll listener + rAF, written via refs (no React state on scroll). Reduced motion: no active tracking, all labels neutral.
- [ ] **Step 2: Wire into `Home.tsx`** inside `<Section id="features" eyebrow="What it does" title="Features">`; remove `useReveal` and `.reveal` usage there.
- [ ] **Step 3: Verify build/lint/test** → 0; screenshot at 1440/390.
- [ ] **Step 4: Commit** `feat: features as floors`.

---

### Task 8: Minutes, Calendar, Team cleanup and dead code removal

**Files:**
- Modify: `src/pages/Minutes.tsx:65`, `src/pages/Calendar.tsx:41,64`, `src/components/Cards.tsx:55-105`, `src/index.css`
- Delete: `src/lib/reveal.ts` if unused

- [ ] **Step 1:** Minutes: remove `row-enter` and `--row-delay`; add `tabular-nums` to number and date cells.
- [ ] **Step 2:** Calendar: remove `useReveal` and `reveal-row`; `tabular-nums` on weeks column.
- [ ] **Step 3:** Team: `ProfileCard` hover `scale-105` → `scale-[1.03]` on the photo only (card lifts `-translate-y-0.5`); remove `card-rise` from `ProfileGrid`.
- [ ] **Step 4:** Delete CSS blocks `.reveal`, `.row-enter`, `.reveal-row`, `.card-rise`, and `hero-rise` if no longer referenced (`grep -rn "<class>" src` returns nothing). Delete `src/lib/reveal.ts` if `grep -rn useReveal src` is empty.
- [ ] **Step 5: Verify build/lint/test** → 0.
- [ ] **Step 6: Commit** `refactor: drop template motion from tables and team`.

---

### Task 9: Audit

**Files:** any touched above (fixes only)

- [ ] **Step 1:** Run the Vercel web-interface-guidelines checklist (rules in `vercel-labs/web-interface-guidelines` `command.md`) over `src/components/*.tsx` and `src/pages/*.tsx`; output `file:line – issue`; fix findings.
- [ ] **Step 2:** Taste-skill checks: no fade on every section, hover lift ≤2px and image zoom ≤1.03, one hero entrance, no violet, no invented figures.
- [ ] **Step 3:** Playwright CLI screenshots of every route at 390/768/1440 × light/dark into `shots/` (gitignored); reduced-motion pass on Home and Milestones; check `scrollWidth === innerWidth` on each.
- [ ] **Step 4:** Contrast check of text on sky-light and night backgrounds (≥4.5:1 body, ≥3:1 large).
- [ ] **Step 5:** `npm test && npm run build && npm run lint` → all 0.
- [ ] **Step 6: Commit** `fix: audit findings for city identity`.

---

### Task 10: Team feedback round (2026-11-21)

Added to the plan after the team reviewed the running site. Same Global Constraints apply.

**Files (expected):**
- Modify: `src/components/Skyline.tsx`, `src/lib/skyline.ts`, `src/lib/skyline.test.ts`, `src/index.css`
- Modify: `src/components/MilestoneStreet.tsx` (and `src/lib/street.ts` only if needed)
- Modify: `src/components/FeatureFloors.tsx`

**1. Home hero skyline (`<Skyline variant="hero" />`)**
- At the start of the animation some ✓ marks overlap (each other / the windows). Fix so no ✓ ever overlaps anything.
- Each ✓ sits **on top of its building**, above the roof (centred on the shaft, a few units above `b.y`), not inside the facade.
- The shaft line (the "elevator") rises from the ground **up to the top window row** of its building (its top edge aligned with the top of the first window row), not to an arbitrary `h - 32`.
- Keep: rise animation from the ground, ✓ pops after its shaft finishes, reduced-motion final state, every building validated.
- Test: in `skyline.test.ts` (or a new pure helper exported from `src/lib/skyline.ts`, e.g. `shaftTop(b)` / `checkPosition(b)`), assert the check y is above `b.y` and that check x-ranges of neighbouring buildings never overlap.

**2. Page-header strip (`<Skyline variant="strip" />`)**
- Team says it "doesn't look like buildings". Make it read as a small skyline: taller strip (≈ 96 px, e.g. `h-24`, adjust `SKYLINE_GEOMETRY.strip` accordingly), buildings with visible window grids, varied heights; keep the single ✓ on the last fully visible building, now on top of its roof like the hero; keep `xMaxYMax slice` so the ✓ stays visible at 390/768/1024/1440.

**3. Milestones street (`MilestoneStreet.tsx`)**
- Team says it doesn't read as buildings nor as clickable. Make each milestone clearly a **building**: window grid on the facade, a roof ledge/cap, a door at the base, the elevator shaft (lit amber for done, unlit for next/future) running up to the top window row, ✓ on the roof for done.
- Make **done** buildings obviously clickable: pointer cursor, hover/focus lift (≤2 px) plus a visible hover state on the facade (e.g. border/stroke turns accent), and a "View →" affordance in the caption. The whole building + caption is one link with visible `:focus-visible` ring.
- Caption: the team dislikes the current loose caption (code / title / date stacked under the building). Replace with a tidy, aligned label: code as a small badge (e.g. `M1`), title on one or two lines, date in muted text, and for done buildings "View →" (accent in dark, petrol in light). Captions in one row share the same top alignment.
- **Phase timeline arrow:** under the phase labels (INCEPTION, ELABORATION, CONSTRUCTION, TRANSITION) draw one continuous horizontal arrow pointing right (→) spanning all districts, with the arrowhead at the right end, so the phases read as a progression in time. On mobile (horizontal scroll container) the arrow spans the full scroll width.
- Keep: districts by phase, states done/next/future, `StreetBuilding.title/date` (no bracket text), next = dashed outline + "Presentation on {date}", future = faded, non-link buildings keep their aria-label, reduced-motion final state.

**4. Features (`FeatureFloors.tsx`)**
- Remove the feature descriptions from the rendering (titles only). Keep the `description` field in `site.ts` data. Tighten the vertical spacing between floors now that rows are shorter.

**Verification**
- `npm test && npm run build && rtk proxy npm run lint` → all 0.
- Screenshots (Playwright, `shots/t10-*`): Home hero at 1440×900 and 390×844 at t=0.3s, t=1.5s and t=5s (no ✓ overlaps at any time), light + dark; #/minutes header strip at 390 and 1440; #/milestones at 1440 and 390, light + dark, plus one with a done building hovered and one with keyboard focus on a done building; Home features section.
- `document.documentElement.scrollWidth <= innerWidth` on every screenshot page.

**Commit(s):** small, e.g. `feat: roof checks and window-height shafts in skyline`, `feat: milestone buildings with windows, clickable captions and phase arrow`, `feat: feature floors show titles only`.

**Addendum (user feedback 2):** strip buildings plain blue (no shafts, no ✓); windows laid out symmetrically around the shaft with equal gap and pitch in every building (pure helper, unit-tested); milestone buildings bigger and captions larger/high-contrast.
**Addendum:** item 4 cancelled — features keep their descriptions.
**Addendum:** page headers show only title + intro (strip removed). Milestones street fits one page without horizontal scroll at every width (wraps on mobile).
