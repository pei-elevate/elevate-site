# elevate microsite — "City" identity refactor

Date: 2026-11-21 · Owner: Claudino Martins · Status: draft for approval

## Intent and why

The microsite was built by adapting last year's PEI microsites, so it reads as the generic template (header with yellow underline, uniform card grids, tables, fade-ins on every scroll). The team wants the site to have an identity of its own, with animations that mean something, before **Milestone 4 is presented on 15/12/2026**.

The chosen direction is **"The City"**: elevate is about *every elevator in the municipality of Aveiro being known and validated*. The site shows that scale: a skyline of Aveiro where each building's elevator shaft rises and gets a ✓. *(Revised 2026-11-21: the team dropped the animated elevator from the hero and kept the original headline.)*

Audience: the M4 jury (advisors), the Câmara Municipal de Aveiro, and later visitors following the project through the second semester.

## Goals

- A recognisable visual identity built from the project's own subject (city → elevator shafts → validated ✓), not from a reference brand.
- One signature animation (the Home hero) and a small number of meaningful secondary motions.
- Home and Milestones redone and deployed before 15/12; the rest of the pages follow the same system.
- Content editing workflow unchanged: all content stays in `src/data/site.ts` and `src/content/minutes/*.md`.
- Milestones overview scales to many more milestones (second semester adds more) with zero code changes per milestone.

## Non-goals

- No content rewrite (copy in `site.ts` stays, except hero lines below and the M5–M8 placeholders).
- No new routes, no CMS, no backend.
- No change to deploy (GitHub Pages, `HashRouter`, `base: './'`).
- Milestone detail page (`Milestone.tsx`) content layout is not redesigned; it only inherits tokens and the new page header.

## Anti-goals (failure even if it "works")

- Looks like a copy of another brand (Linear/Vercel/etc.) or of last year's microsites.
- Fade/slide-in on every card, row or section (current `.reveal`, `row-enter`, `card-rise`, list `hero-rise` usage).
- Invented figures (e.g. "1,240 elevators inspected") — the skyline must not show numbers.
- Violet/lavender, purple-blue AI gradients, glowing blobs, glassmorphism.
- Broken reduced-motion, keyboard or screen-reader behaviour compared with today.
- Site not deployable on 15/12 because a big-bang change is half done.

## Constraints

- Stack stays: Vite 8, React 19, TypeScript, Tailwind CSS 4 (`@theme` in `src/index.css`), React Router 7 `HashRouter`, lucide-react. **No new runtime dependencies** (animations in CSS + small hand-written rAF/scroll code like `Elevator.tsx` today).
- Light and dark mode both supported (`.dark` class via `lib/theme.tsx`).
- `prefers-reduced-motion: reduce` → every animation shows its final state; the hero is not pinned.
- Works at 390, 768, 1024, 1440 widths. No horizontal page scroll (the Milestones street may scroll horizontally *inside its own container* on mobile).
- Site language stays English.
- Deadline: 15/12/2026 (M4 presentation). Work ships in phases to `main`.

## Approaches considered

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | Phased refactor in the existing codebase, each phase deployable | Keeps working site at every step; Home + Milestones land first | **Chosen** — safest with the M4 deadline, reuses `Elevator.tsx`, `site.ts`, scroll logic |
| B | Rewrite the frontend from scratch, swap at the end | More freedom, but nothing shippable until done; content layer would be identical anyway | Rejected — deadline risk |
| C | Start from an awesome-design-md DESIGN.md (Linear, Vercel…) | Fast polish | Rejected — contradicts the goal of an identity of its own |

Hero integration options (from mockups): 1 · zoom from city to elevator (first chosen, then dropped by the team during implementation) vs 2 · elevator beside the headline. **Final: no elevator** — original headline over the animated skyline.

Direction options (from mockups): A · The Building (floors as nav), B · The Inspection Record (paper/stamp), **C · The City (chosen)**.

## Design decisions (made with the team)

### Visual system

- **Colours:** keep petrol `#0f4c5c`, accent amber `#ffc857`, deep `#092e40` family. Add the deep radial "night city" background used in the mockup for dark mode hero/headers. Light mode gets the same city treatment with a light sky (petrol buildings on off-white/pale sky).
- **Type:** *Outfit* everywhere, as before (team decision 2026-11-21: Bricolage Grotesque dropped). Headings keep `text-wrap: balance`.
- **The ✓ mark** from the logo is the recurring signature: appears when something is "validated" (lit shaft, done milestone, page header entering).

### Home

1. **Hero — headline over the city (revised 2026-11-21 by the team):**
   - Keeps the original headline and its existing strike/highlight animation: "From ~~Paperwork~~ / To **Full Control**".
   - Subtitle: "Information System for the Management and Inspection of Municipal Elevators"
   - A full-width skyline of Aveiro along the bottom of the hero. On load (once), each building's elevator shaft line **grows upward** from the ground and, when it reaches the top, a ✓ appears above it, building by building.
   - **No elevator, no zoom, no scroll pinning** in the hero. The hero is one screen tall; the Features section follows directly below.
   - Every building is validated: every shaft rises fully and gets a ✓.
   - No CTA button in the hero.
   - Reduced motion: shafts and ✓ shown in their final state.
   - The old `ElevatorIllustration` and the scroll-phase logic built for the zoom are removed from the codebase (recoverable from git history).
2. **Features as floors:** each feature is a floor in a vertical "shaft" layout; an amber indicator lights each floor as it passes the viewport centre. Replaces the uniform card grid and its left/right reveal. *(Builder's call, approved via doc review)* Reading order keeps `features` order, and floors are numbered **top-down ending at G** (first feature = highest floor, last = G), so scrolling down continues the hero's downward ride.

### Interior pages

- **`PageHeader`:** thin skyline strip under the title, ✓ lights once on enter. Replaces the yellow underline bar.
- *(Call made in review)* The amber underline bar is also removed from `Section` titles and from the Milestone detail section headings (`Milestone.tsx`); they get the display heading style instead. Only the bar markup changes on the detail page, not its layout. Shared by Minutes, Calendar, Team, Milestones, Milestone detail, Documentation.
- **Milestones overview — "a street that grows":**
  - Each milestone = a building; heights varied (deterministic per index), not monotonically increasing.
  - Buildings grouped into **districts by `phase`** (Inception · Elaboration · Construction · Transition), phase name under each district.
  - States derived from data: not `hidden` → **done** (lit shaft + ✓, links to detail); first `hidden` → **next** (dashed outline + date); later `hidden` → **future** (faded silhouette).
  - Desktop wraps to the next row when full; mobile scrolls horizontally inside the container.
  - *(Decided with the team)* **Placeholders M5–M8** are added to `allMilestones` in `site.ts` as `hidden: true`, using the existing square-bracket placeholder convention (`name: '[M5 NAME]'`, `date: '[DATE]'`, empty `sections`, placeholder `canvaEmbedUrl`). Phase defaults to `'Transition'` (2nd semester in the calendar) until the team says otherwise. Placeholder name/date render as "To be announced" (via `isPlaceholder`). After M4 is presented and unhidden, M5 becomes **next** and M6–M8 **future**, so the street visibly continues.
  - Placeholder milestones appear in the navbar dropdown and mobile menu the same way hidden ones do today ("Soon"), and have no detail route.
  - Adding a milestone in `site.ts` adds a building. The `Milestone['id']` union (`'m1' | … | 'm4'`) is widened to `string` (or `` `m${number}` ``) so new milestones type-check.
  - The navbar dropdown stays a plain list.
- **Minutes / Calendar:** cleaner tables, `tabular-nums` for numbers/dates, no per-row entrance animation.
- **Team:** photos kept; hover zoom reduced to ~1.03; no staggered card rise.
- **Documentation / Milestone detail / 404:** inherit tokens and the new header only.

### Motion rules

- Only `transform`/`opacity` animated; no `transition: all`.
- Allowed motions: hero sequence, features floor indicator, page-header ✓, milestone shafts lighting once, hover micro-motion (lift ≤2px, image zoom ≤1.03), existing page transition and mobile menu.
- Removed: `.reveal` usage on Home features, `row-enter` (Minutes), `.reveal-row` (Calendar), `card-rise` (Team), staggered `hero-rise` on milestone cards. Unused CSS and `useReveal` deleted if nothing else uses them.

## Phases (each ends deployable on `main`)

1. **Tokens & type** — fonts, colour tokens, display heading style, light/dark sky backgrounds.
2. **Home hero** — original headline, new subtitle, animated skyline (shafts grow, ✓ appears); remove elevator and zoom code.
3. **Milestones street** — new overview, widened id type.
4. **Page header + Features floors.**
5. **Minutes / Calendar / Team cleanup**, removal of dead animation code.
6. **Audit** — Vercel web-interface guidelines + taste-skill rules as checklist; Playwright CLI screenshots at 390/768/1440 in light and dark; `npm run build` and `npm run lint` clean.

Phases 1–3 are the must-have for 15/12; 4–6 follow if time allows before, otherwise right after.

## Verification

- `npm run build` (tsc + vite) and `npm run lint` pass after each phase.
- Screenshots via Playwright CLI at 390/768/1440, light + dark, reduced motion on/off, for Home and Milestones at minimum.
- Keyboard pass: skip link, nav, milestone buildings focusable as links with visible focus, dropdown.
- Hero: skyline animation plays once on load, final state under reduced motion; no layout shift.

## Left to the builder

- Exact skyline geometry (count, widths, window pattern) — deterministic, no randomness per render.
- Exact light-mode sky colours, within petrol/amber/off-white.
- Component/file split (e.g. `components/Skyline.tsx`, `components/MilestoneStreet.tsx`).

## Reference

- Mockups: `.superpowers/brainstorm/44803-1795294730/content/directions.html` (direction C) and `elevator-fit.html` (option 1). Throwaway; not to be shipped.
