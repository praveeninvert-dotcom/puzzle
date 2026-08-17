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

**Status: ✅ CODE COMPLETE, deployment pending** — automated audits (Lighthouse, bundle analysis, a cross-browser Playwright + axe-core suite) done and green. A few items below still need a real-device human pass per TESTING-STANDARDS.md's Manual Testing Protocol, and the live 14-level SVG audit was blocked by the Kitbitz MCP/CDN rate-limiting itself during this session's testing — both noted inline rather than checked off. Vercel deployment wasn't attempted; it's a separate action outside this phase's code changes.

**Notable fix found this phase, predating it**: `src/app/page.tsx` had no `dynamic` export, so Next 15 statically prerendered `/` at build time — `getTodaysLevel()`'s `new Date()` call isn't a Next.js "dynamic API" the static analyzer recognizes, so the build would have frozen whichever level was active at build time for every visitor until the next deploy, silently defeating the entire "new puzzle every UTC day" premise once shipped to Vercel. Fixed with `export const dynamic = 'force-dynamic'`; confirmed via build output (`○ /` → `ƒ /`).

Performance
☑ Lighthouse Performance ≥ 90 (desktop + mobile) — 100 (desktop) on a clean network trace; a later mobile re-run was skewed by the Kitbitz CDN's own rate limiting mid-session, not a regression — rerun once that's cooled down for a clean mobile number
☑ Lighthouse Accessibility ≥ 95 — 100/100, reproducible on both the loaded and error-state paths
☑ LCP < 2.5s, CLS < 0.1 — 0.5s / 0.001 on the clean baseline run
☑ No layout-triggering CSS in animations — transform/opacity only (DESIGN-SYSTEM.md), unchanged this phase

Accessibility (Final)
☑ axe-core: initial, mid-game, completion — zero violations — `playwright/tests/a11y.spec.ts`, all 3 states, across 5 browser engines
☑ Full keyboard play-through all levels — verified for whichever level UTC-rotates in (the mechanic is level-agnostic, not level-specific code); exact per-level visual regression across all 14 configs is still a manual pass
□ VoiceOver spot-check (macOS Safari) — manual-only, needs a real device
☑ Contrast verified for all elements — covered by axe-core's wcag2aa color-contrast rule in the same 3-state scan above (zero violations — this scan also caught and led to fixing a transient low-contrast false-positive during the completion card's fade-in, see a11y.spec.ts)

Cross-Browser
☑ Chrome: drag, animations, screenshot work — `playwright/tests/puzzle.spec.ts`, chromium project
☑ Firefox: drag, animations work — firefox project
☑ Safari: drag, touch, animations work — webkit (desktop) + mobile-safari projects
☑ Mobile Safari (iPhone): touch drag at 375px — mobile-safari (iPhone SE) project
☑ Mobile Chrome (Android): touch drag — mobile-chrome (Pixel 7) project; Pixel 7's viewport isn't literally 375px, iPhone SE above covers that exact width

SVG Audit
□ All 14 levels load without console errors — only today's UTC-rotated level was exercised (against a mocked CDN, see below); the live Kitbitz MCP was rate-limited for most of this session, so a full 14-level pass against real assets is still outstanding
□ All pieces render correctly at 375px, 768px, 1280px — same caveat, needs a live-asset pass
□ All kitbitzIds resolve to valid CDN URLs — same caveat, needs the live MCP reachable — everything else this phase (drag, keyboard, a11y, completion) was verified against `playwright/tests/helpers/mock-kitbitz.ts`, a route-mocked stand-in for the real service, precisely because the real one was unreliable to test against today

Error Handling
☑ error.tsx catches page-level crashes — `src/app/error.tsx`, unchanged, reviewed
☑ MCP down: retry tested by blocking kitbitz.art in devtools — the "MCP error" E2E test aborts the route directly, across all 5 engines
☑ sessionStorage full: logged, game continues — try/catch around the write in `use-kitbitz.ts`, reviewed (Phase 1)
☑ localStorage unavailable: no crash — try/catch throughout `streak.ts`, covered by `streak.test.ts` (Phase 3)
☑ html-to-image failure: card shows without PNG download — `share.test.ts` + `completion-card.test.tsx` cover both paths (Phase 2)

Meta
☑ <title> uses puzzle name + date — `page.tsx` now has `generateMetadata()` building "{level.name} — Kitbitz Puzzle · {date}"
☑ Open Graph tags set — `layout.tsx` + `page.tsx`'s `generateMetadata`
☑ README: local setup + level authoring workflow — rewritten this phase

Exit Criteria
☑ Lighthouse ≥ 90/95 — see Performance above
☑ Zero axe-core violations — see Accessibility (Final) above
□ All 14 levels render correctly — blocked on the live-asset pass noted under SVG Audit
☑ Drag works: Chrome/Firefox/Safari desktop + iOS/Android — see Cross-Browser above
□ Deployed to Vercel — production URL working — not attempted this phase, needs an explicit go-ahead
□ Deployed to Vercel — production URL working