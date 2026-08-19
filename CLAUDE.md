# Kitbitz Puzzle — Claude Context File
# Auto-loaded by Claude Code on every session.
# Overrides global standards. Leave blank sections to inherit defaults.

---

## Project Identity

**Name**: Kitbitz Puzzle
**Type**: Daily browser puzzle game
**Status**: Pre-launch / Active development
**Launched**: Not yet

**What it does in one sentence**:
A daily room-decoration puzzle using Kitbitz hand-drawn SVG illustrations, played as Scene Memory — watch the scene assemble, then reconstruct it from memory. Click to select, click to place. No drag-drop. Complete the room, share your score, protect your streak.

**Primary users**:
Casual web players looking for a short daily creative break. Comfortable with clicking on desktop and tapping on mobile. Will share results if the card looks good.

---

## Tech Stack (This Project)

> Global defaults are in ~/.claude/standards/GLOBAL-STANDARDS.md
> Significant overrides listed below — this project diverges meaningfully from defaults.

**Framework**: Next.js 15 (App Router)
**Database**: NONE — no database, no Prisma, no server-side persistence
**Auth**: NONE — no authentication of any kind
**State**: React useState + useReducer only (no Zustand needed at this scale)
**Server state**: No React Query — data is fetched once at puzzle load, cached in sessionStorage
**Forms**: None
**Animation**: CSS keyframes only (not Framer Motion) — scoped by piece ID in animations.css
**Additional dependencies**:
  - `html-to-image` — PNG screenshot of completed canvas for download/share
  - Kitbitz MCP at `https://kitbitz.art/api/mcp` — SVG asset catalog (unauthenticated, Streamable HTTP)
  - No drag library — Scene Memory is click-to-select, click-to-place. `@dnd-kit/*` was removed when the drag-drop mechanic was replaced.

**No backend services. No environment variables required for core functionality.**

---

## Design Overrides

> Global design standards in ~/.claude/standards/DESIGN-SYSTEM.md

**Primary color**: Warm purple — `#5a3d8a` (matches Kitbitz brand)
**Font**: Geist (Next.js default)
**Brand feel**: Warm, tactile, and calm. Hand-drawn illustration energy. Rounded corners, muted palette, generous whitespace. Think a cozy game, not a productivity tool.

**Special UI decisions**:
- No shadcn/ui — this is a game, not a form-heavy app. Raw Tailwind + custom components only.
- Canvas background is kit-specific (set per level in `backgroundClass`). Never use `bg-background` on the canvas.
- No ghost outlines, no drop-zone hints, no silhouettes — Scene Memory is played from memory, not matched against visible targets. The old silhouette system (`silhouette.tsx`, `reference-scene.tsx`) was deleted.
- Piece tray uses a masonry/grid layout, not a list.
- Completion card is an overlay/modal on the canvas, not a separate page.
- No navigation, no header, no sidebar. The puzzle IS the page.

---

## Architecture Decisions (This Project)

**Route structure**:

/ — Main puzzle page (today's level)
/api/og — Vercel OG edge function for share link previews


No other routes. This is a single-page experience.

**Coordinate system**: All piece target positions are stored as percentages (0–100) of canvas width/height, not fixed pixels. Convert to px at render time using canvas element dimensions. This is non-negotiable — fixed px breaks every screen that isn't the author's monitor.

**Asset pipeline**:
1. Level config contains `kitbitzId` strings (stable Kitbitz catalog IDs)
2. On puzzle load, `useKitbitz` calls `prepare_asset_pack` via MCP → gets CDN URLs
3. SVG text is fetched from CDN, normalized (strip `<script>`, enforce `width/height 100%`, wrap in `<g data-piece-id>`)
4. Cached in sessionStorage keyed by `kitbitzId`
5. Inline SVG rendered inside piece components

**MCP client** (`lib/kitbitz.ts`): POST to `https://kitbitz.art/api/mcp` with `{ tool, params }`. No auth headers. Tools used: `prepare_asset_pack`, `search_illustrations`, `curate_scene`.

**Scene Memory mechanic**:
- `lib/scoring.ts` — pure scoring functions (no side effects): distance-based per-piece scoring, star rating, and the assembly entry-direction/stagger sequencing. Fully unit-tested.
- `hooks/use-assembly.ts` — the assembly/scatter sequence orchestrator. Pure timing state (visible/settled/scattered piece ids, ambient flag) driven by `setTimeout`; components read its state to pick CSS animation classes, it does no DOM work itself.
- `hooks/use-puzzle.ts` — the full state machine (loading → assembling → watching → scattering → placing → scoring → complete), composing `useKitbitz` + `useStreak` + `useAssembly` internally.

**Level authoring workflow** (for adding new levels):

Connect to Kitbitz MCP (https://kitbitz.art/api/mcp, Streamable HTTP, no auth).
Use curate_scene to select 5-7 objects that make a coherent [kit] scene.
Use prepare_asset_pack to get stable IDs and SVG URLs.
Design target positions as percentages for a 100×50 (2:1 aspect ratio) coordinate space.
Assign entrance animation class and ambient animation class per piece.
Output a TypeScript Level object matching the type in types/puzzle.ts.


**Monorepo?**: No. Single Next.js app.

**External integrations**: Kitbitz MCP (read-only, public, unauthenticated).

---

## Current Milestone

**Milestone**: v1.0 — Playable Daily Puzzle
**Goal**: 14 levels, working Scene Memory mechanic, completion card, streak tracking. Ship to Vercel.
**Target date**: No hard deadline — weekend build cadence.

**Status**: Phases 1–4 code-complete (see PHASE-CHECKLIST.md's Phase 4 section for the current exit-criteria state — Lighthouse ≥ 90/95 is automated and verified; a live 14-level SVG audit and the actual Vercel deploy are the two items still open). Phase 5 ✅ (Scene Memory mechanic) — the drag-drop mechanic was fully replaced with click-to-select/click-to-place Scene Memory: watch the scene assemble, scatter, reconstruct from memory, get scored. Accessibility and cross-browser interaction for the new mechanic are confirmed via TESTING-STANDARDS.md's Manual Testing Protocol, not an automated suite. Not yet deployed — **Launched: Not yet** above stays accurate until that happens.

See `ROADMAP.md` for phase breakdown.

---

## Known Constraints

- **No backend** — everything is client-side or edge (OG image route). Don't add a database or API routes that require server state.
- **Kitbitz MCP is a third-party dependency** — if it's down, the puzzle is down. Graceful error state is required (R-012). Do not make MCP calls on every render — cache aggressively.
- **SVG cross-origin** — all SVGs must have `crossOrigin="anonymous"` on img elements, or be inlined. html-to-image fails on cross-origin resources.
- **Percentage coordinates** — never hard-code pixel positions for piece targets. If you see `target: { x: 420, y: 160 }`, that's wrong. It must be `target: { x: 65.6, y: 50 }` (percentage of canvas).
- **Click-to-place, not drag** — Scene Memory has no drag interaction. Selecting a tray piece then clicking the canvas must work identically with mouse click and touch tap; there's no `delay`/`tolerance` tuning to get right since there's no drag gesture to disambiguate from a tap.
- **Animations are UTC-sensitive** — `getTodaysLevel()` must use UTC date, not local date. A player in UTC+5:30 should see the same puzzle as a player in UTC-8 for any given calendar day.
- **No localStorage for puzzle state mid-game** — only streak and completion status persist. In-progress puzzle state is session-only (page refresh resets it). This is a deliberate product decision.

---

## Things Claude Should Never Touch Without Asking

- `lib/levels.ts` — adding levels is fine, but do not restructure the Level type or rename fields without updating all 14+ level configs simultaneously
- `lib/kitbitz.ts` — the MCP call format is tied to a third-party API; changes need to be tested against live MCP before committing
- The percentage coordinate system — do not "simplify" it to fixed pixels under any circumstances
- `styles/animations.css` — animation class names are referenced by string in level configs; renaming breaks levels silently

---

## Useful Context

- This is a **game**, not a web app. Apply game-design thinking: feedback is immediate, state transitions are clear, every interaction has a visual response.
- The Kitbitz SVG catalog has 2,043 illustrations across 13 kits (interior, city, halloween, space, ruins, etc.). Use `search_illustrations` to discover assets; use `curate_scene` to design coherent level compositions.
- SVGs from Kitbitz are CC0 — no attribution required, commercial use fine, edit freely.
- The MCP endpoint (`https://kitbitz.art/api/mcp`) is Streamable HTTP, unauthenticated. In Claude Code, add it as an MCP server to design levels interactively.
- `html-to-image` has a known issue with inlined SVGs that contain `<foreignObject>` — if screenshot fails, fall back to a static completion card without the scene preview (don't crash).
- The puzzle resets on page refresh by design. "Continue where I left off" is a v2 feature.
- All animation classes live in `styles/animations.css` and are scoped by class name (e.g., `.anim-sway`, `.anim-breathe`). Tailwind `animate-*` utilities are NOT used for piece animations — they don't support the custom keyframes we need.