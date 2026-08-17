# ROADMAP.md
# Phase breakdown for v1.0 milestone.
# Each phase = 1-2 days of work, 2-4 execution plans.

---

## Milestone: v1.0 — Playable Daily Puzzle

**Goal**: A fully playable daily puzzle with 14 launch levels, completion sharing, and streak tracking. No backend. Deployable to Vercel in a single push.
**Requirements covered**: R-001 through R-105

---

## Phases

### Phase 1: Foundation + Puzzle Mechanic
**Status**: 🔲 Planned
**Requirements**: R-001, R-002, R-003, R-004, R-005, R-006, R-007, R-010, R-011, R-012, R-013, R-020, R-021, R-022, R-023, R-024, R-050, R-051, R-052, R-053, R-100, R-101, R-103, R-104, R-105
**Goal**: A working drag-and-drop puzzle with real Kitbitz SVG assets, snap logic, ghost outlines, and responsive layout. One fully configured level. Playable on desktop and mobile.

What's included:
- Project scaffold: Next.js 15, TypeScript strict, Tailwind, @dnd-kit/core, @dnd-kit/modifiers
- Kitbitz MCP client (`lib/kitbitz.ts`) — fetch, normalize, cache SVGs
- Core types (`types/puzzle.ts`) — PieceConfig, Level, PuzzleState with percentage-based positions
- `useKitbitz` hook — fetch SVG markup, sessionStorage cache, graceful error state
- `usePuzzle` hook — piece state machine (tray → dragging → placed → locked), snap proximity logic
- `PuzzleCanvas` component — drop zone, ghost outlines, placed/locked piece rendering
- `PiecesTray` component — shuffled draggable piece grid
- `DraggablePiece` component — dnd-kit draggable SVG wrapper
- `ReferenceScene` component — frozen target room layout
- Entrance animation CSS for initial piece types (bounce-in, settle, drop-in, slide-up, spin-in)
- Responsive layout: side-by-side on desktop, vertically stacked on mobile
- 1 fully configured level (interior kit, 5 pieces) with real Kitbitz IDs and target positions
- dnd-kit TouchSensor configured for mobile drag support

**Exit criteria**: Player can load the page, see the reference scene and shuffled tray, drag all 5 pieces to their targets, watch entrance animations play on each snap, and see the canvas complete. Works on 375px mobile with touch. MCP error shows a friendly message.

---

### Phase 2: Level Library + Completion Flow
**Status**: 🔲 Planned
**Requirements**: R-008, R-009, R-021, R-030, R-031, R-032, R-033, R-034, R-035
**Goal**: 14 levels configured across multiple Kitbitz kits. Timer. Completion card with share and download. Vercel OG image. Daily rotation live.

What's included:
- `useTimer` hook — starts on first drag, stops on final lock, formatted MM:SS output
- Ambient scene animations — CSS classes applied to locked pieces on completion (sway, pulse, breathe)
- `CompletionCard` component — elapsed time, copy-link button, PNG download button, reset button
- `lib/share.ts` — URL encoder with puzzle date param, html-to-image canvas capture
- `app/api/og/route.tsx` — Vercel OG edge function for social link preview cards
- `getTodaysLevel()` — UTC date to level index, deterministic rotation
- 13 additional levels designed via Kitbitz MCP (curate_scene + prepare_asset_pack), spanning at minimum: interior (×5), city (×3), halloween (×3), space (×2), one wildcard kit
- Each level: 5-7 pieces, distinct background color, all entrance + ambient animations assigned
- Level design Claude Code workflow documented for future level additions

**Exit criteria**: Player completes a puzzle, sees the completion card with their time, copies the share link, downloads the PNG, and can reset. Visiting tomorrow shows a different puzzle. OG image renders correctly when URL is pasted into Twitter/Slack. All 14 levels configured with real Kitbitz IDs.

---

### Phase 3: Streak + Persistence
**Status**: 🔲 Planned
**Requirements**: R-040, R-041, R-042, R-043
**Goal**: Players have a reason to return tomorrow. Streak counter persists across sessions via localStorage. Already-played state shows on revisit.

What's included:
- `lib/streak.ts` — read/write/reset streak from localStorage with UTC date comparison
- `useStreak` hook — current streak count, today's completion status, last played date
- Streak display on `CompletionCard` — "🔥 3-day streak" badge
- Already-played state on page load — if today's puzzle is complete, show completion card immediately with option to replay
- Streak resets to 0 if a UTC day is skipped between completions

**Exit criteria**: Play Monday, see streak = 1. Play Tuesday, see streak = 2. Skip Wednesday. Play Thursday, see streak = 1. Revisit a completed puzzle same day — see completion card immediately. localStorage cleared — streak resets cleanly.

---

### Phase 4: Polish & Performance
**Status**: 🔲 Planned
**Requirements**: R-100, R-101, R-102, R-103
**Goal**: Production-ready quality across all 14 levels and all breakpoints.

What's included:
- Lighthouse audit all key pages — Performance ≥ 90, Accessibility ≥ 95
- axe-core Playwright scan across all interactive states (tray, mid-puzzle, completion)
- Keyboard accessibility: all tray pieces focusable, Enter to place at target (fallback for non-mouse users)
- Cross-browser testing: Chrome, Firefox, Safari (desktop + mobile)
- SVG rendering audit across all 14 levels — catch any Kitbitz asset normalization edge cases
- Animation performance check — no jank on ambient loop animations, GPU-composited transforms only
- Error boundary on page root — MCP failure, sessionStorage unavailable, malformed SVG
- Meta tags: unique `<title>` per puzzle date, Open Graph for landing page
- README with local setup instructions and level-authoring workflow

**Exit criteria**: Lighthouse Performance ≥ 90, Accessibility ≥ 95 on puzzle page. Zero axe-core violations. Drag-and-drop works on Chrome/Firefox/Safari desktop and iOS/Android mobile. All 14 levels render without visual defects.

---

## Phase Status

| Phase | Name | Status | Requirements |
|-------|------|--------|--------------|
| 1 | Foundation + Puzzle Mechanic | 🔲 Planned | R-001–007, R-010–013, R-020–024, R-050–053 |
| 2 | Level Library + Completion Flow | 🔲 Planned | R-008–009, R-021, R-030–035 |
| 3 | Streak + Persistence | 🔲 Planned | R-040–043 |
| 4 | Polish & Performance | 🔲 Planned | R-100–105 |

Status: 🔲 Planned | 🚧 In Progress | ✅ Done | ⏸ Blocked

---

## Notes

Phase 1 is the hardest. The snap logic, dnd-kit configuration, percentage-based coordinate system, and MCP integration all need to work together before anything else is meaningful. Don't rush to Phase 2 until Phase 1 is solid on both desktop and mobile.

Phase 2's biggest risk is level authoring time. Each level needs real Kitbitz IDs, calibrated target positions, and assigned animations. Use the Claude Code MCP workflow (curate_scene → prepare_asset_pack → build Level config) to design multiple levels in parallel rather than one at a time.

Phase 3 is small and low-risk. localStorage is the right call — don't overthink it.

Phase 4 catches whatever Phase 1-3 cut for speed. Budget a full day for it; SVG cross-browser rendering has known surprises.