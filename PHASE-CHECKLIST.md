# Phase Checklist — Kitbitz Puzzle
# Run before marking any phase complete. No auth, no DB — checklists are game-focused.

---

## Universal (Every Phase)

Code Quality
□ TypeScript compiles with zero errors (npm run type-check)
□ ESLint passes (npm run lint)
□ No console.log in committed code (console.error is OK)
□ No TODO comments without a linked requirement ID

Git
□ All tasks committed (git status is clean)
□ Commit messages follow convention (type(scope): description)
□ No .env files committed

Tests
□ npm run test passes (zero failures)
□ New logic has corresponding tests
□ No tests skipped with .skip() unless documented

Review
□ /gsd:verify-work completed
□ All phase requirements marked ✅ in REQUIREMENTS.md


---

## Phase 1: Foundation + Puzzle Mechanic

**Status: ✅ COMPLETE** — see ROADMAP.md's Phase 1 section for the verified deviations from the original plan (real Kitbitz asset ID format, CSP host, manual-only E2E testing, `computeLevelIndex` rotation testing, and explicit keyboard focus management).

Project Setup
□ Next.js 15 + TypeScript strict — npm run dev works
□ Tailwind configured with color tokens from DESIGN-SYSTEM.md
□ @dnd-kit/core + @dnd-kit/modifiers installed
□ html-to-image installed
□ styles/animations.css created and imported in globals.css
□ Vitest configured (E2E and a11y are manual — see TESTING-STANDARDS.md's Manual Testing Protocol)

Types and Core Lib
□ types/puzzle.ts: PieceConfig, Level, PuzzleState, PieceState defined
□ All target positions use percentage (x, y, w, h are 0–100)
□ lib/kitbitz.ts: callMCP, getSVGMarkup, normalizeSVG implemented
□ lib/levels.ts: getTodaysLevel() uses UTC date, at least 1 real level configured
□ lib/utils/svg-normalize.ts: strips <script>, enforces width/height 100%

Asset Pipeline
□ useKitbitz: batches all kitbitzIds in single prepare_asset_pack call
□ useKitbitz: sessionStorage cache hit confirmed on re-render
□ useKitbitz: error state → LoadingError with retry (no white screen)
□ SVGs load correctly for level-01 — verified in browser

Game Mechanic
□ usePuzzle: state machine (tray → dragging → placed/locked) works
□ usePuzzle: snap uses percentage-based distance
□ usePuzzle: locked pieces cannot be re-dragged
□ usePuzzle: state.complete true when all pieces locked
□ dnd-kit: PointerSensor + TouchSensor configured
□ TouchSensor: delay: 100, tolerance: 5
□ onDragEnd → usePuzzle.dropPiece with canvas-relative % coordinates

Components
□ PuzzleCanvas: ghost outlines aria-hidden, dashed, low opacity
□ PuzzleCanvas: locked pieces render with entrance animation class
□ PiecesTray: locked pieces removed from tray
□ DraggablePiece: keyboard Enter places at target (onKeyboardPlace)
□ ReferenceScene: fully aria-hidden
□ Entrance animations: anim-bounce-in, anim-settle, anim-drop-in, anim-slide-up, anim-spin-in in animations.css

Layout
□ Desktop (≥ 1024px): 3-column [reference | canvas | tray]
□ Mobile (< 1024px): stacked [reference → canvas → tray]
□ Canvas: aspect-ratio 2/1, percentage positions correct at 375px, 768px, 1280px

Accessibility
□ Skip-to-puzzle link first focusable element
□ Tray pieces: aria-label with drag + Enter instruction
□ Snap events announced via aria-live
□ Keyboard play-through: all pieces completable via Tab + Enter
□ axe-core scan passes: initial load

Exit Criteria
□ Drag all 5 pieces in level-01 to targets, entrance animations play
□ Keyboard-only play-through works
□ MCP error shows friendly message + retry
□ Works at 375px with touch drag


---

## Phase 2: Level Library + Completion Flow

Level Library
□ 14 total levels in lib/levels.ts (13 new + level-01)
□ Kits covered: interior ×5, city ×3, halloween ×3, space ×2, wildcard ×1
□ All kitbitzIds verified against live Kitbitz MCP
□ Each level: unique backgroundClass, 5–7 pieces, all animations assigned
□ getTodaysLevel() UTC edge case tested

Timer
□ useTimer: starts on first drag, stops on final lock
□ useTimer: formattedTime in M:SS format
□ TimerDisplay: role="timer", aria-live="off"

Ambient Animations
□ anim-sway, anim-breathe, anim-pulse-soft in animations.css
□ Applied to all locked pieces on state.complete
□ Use transform only — no layout properties

Completion Card
□ role="dialog" aria-modal aria-labelledby
□ Shows elapsed time, level name, streak badge (if streak > 0)
□ Focus moves to first button on open
□ Focus trapped within card
□ Escape key works

Share
□ Copy link: clipboard write + "Copied!" feedback for 2s
□ captureSceneImage: try/catch — PNG download hidden on failure
□ /api/og: renders ImageResponse, sanitizes all params
□ OG image confirmed with Slack/Twitter link unfurl

Accessibility
□ Completion card focus trap verified
□ Escape returns focus to canvas region
□ axe-core scan passes: completion state

Exit Criteria
□ All 14 levels playable with real assets
□ Completion card shows time + streak badge
□ Copy link and OG image work
□ Tomorrow loads a different level


---

## Phase 3: Streak + Persistence

Streak Logic
□ lib/streak.ts: getStreak reads with full shape validation
□ lib/streak.ts: setStreak increments correctly, skips same-day double
□ lib/streak.ts: resets to 1 if previous play > 1 UTC day ago
□ All functions wrapped in try/catch for private mode safety

Already-Played State
□ todayComplete === true on load → show completion card immediately
□ "Play again" resets puzzle without clearing streak

Edge Cases
□ localStorage unavailable: game works, streak shows 0
□ Corrupt data: cleared and reset, no crash
□ Same-day double-complete: count does not increment twice
□ UTC midnight transition tested

Exit Criteria
□ Mon streak=1, Tue streak=2, skip Wed, Thu streak=1
□ Revisit same day → completion card shows immediately
□ Clear localStorage → resets cleanly


---

## Phase 4: Polish & Performance

Performance
□ Lighthouse Performance ≥ 90 (desktop + mobile)
□ Lighthouse Accessibility ≥ 95
□ LCP < 2.5s, CLS < 0.1
□ No layout-triggering CSS in animations

Accessibility (Final)
□ axe-core: initial, mid-game, completion — zero violations
□ Full keyboard play-through all levels
□ VoiceOver spot-check (macOS Safari)
□ Contrast verified for all elements

Cross-Browser
□ Chrome: drag, animations, screenshot work
□ Firefox: drag, animations work
□ Safari: drag, touch, animations work
□ Mobile Safari (iPhone): touch drag at 375px
□ Mobile Chrome (Android): touch drag at 375px

SVG Audit
□ All 14 levels load without console errors
□ All pieces render correctly at 375px, 768px, 1280px
□ All kitbitzIds resolve to valid CDN URLs

Error Handling
□ error.tsx catches page-level crashes
□ MCP down: retry tested by blocking kitbitz.art in devtools
□ sessionStorage full: logged, game continues
□ localStorage unavailable: no crash
□ html-to-image failure: card shows without PNG download

Meta
□ <title> uses puzzle name + date
□ Open Graph tags set
□ README: local setup + level authoring workflow

Exit Criteria
□ Lighthouse ≥ 90/95
□ Zero axe-core violations
□ All 14 levels render correctly
□ Drag works: Chrome/Firefox/Safari desktop + iOS/Android
□ Deployed to Vercel — production URL working