# REQUIREMENTS.md
# GSD uses this to keep features in scope during planning.
# Every requirement has an ID for traceability.
# Format: [R-XXX] Description | Phase: N | Priority: must/should/nice

---

## v1 Requirements (Current Milestone)

### Core Puzzle Mechanic
- [R-001] Player can drag a piece from the tray onto the canvas | Phase: 1 | Priority: must
- [R-002] Piece snaps and locks when dropped within snapRadius of its target position | Phase: 1 | Priority: must
- [R-003] Piece returns to tray if dropped outside any snap zone | Phase: 1 | Priority: must
- [R-004] Locked pieces cannot be moved or dragged again | Phase: 1 | Priority: must
- [R-005] Ghost outlines show target positions on the canvas for each piece | Phase: 1 | Priority: must
- [R-006] A reference scene shows the completed target room (frozen, not interactive) | Phase: 1 | Priority: must
- [R-007] Entrance animation plays on each piece when it locks into place | Phase: 1 | Priority: must
- [R-008] When all pieces are locked, the scene "wakes up" with ambient animations | Phase: 2 | Priority: must
- [R-009] Timer starts on first drag, stops on final lock | Phase: 2 | Priority: must

### Asset Loading (Kitbitz MCP)
- [R-010] SVG assets are fetched from Kitbitz MCP at runtime using prepare_asset_pack | Phase: 1 | Priority: must
- [R-011] Fetched SVGs are cached in sessionStorage to avoid redundant network calls | Phase: 1 | Priority: must
- [R-012] If MCP fetch fails, show a friendly error state — no silent white screen | Phase: 1 | Priority: must
- [R-013] SVGs are normalized on load: strip <script> tags, enforce width/height 100% | Phase: 1 | Priority: must

### Level System
- [R-020] 14 levels defined at launch (covering two weeks before looping) | Phase: 1 | Priority: must
- [R-021] Daily level rotates deterministically by UTC date — same date always shows same puzzle | Phase: 1 | Priority: must
- [R-022] Each level belongs to a Kitbitz kit (interior, city, halloween, space, etc.) | Phase: 1 | Priority: must
- [R-023] Each piece config includes: kitbitzId, target position (%), snapRadius, entrance animation class, ambient animation class | Phase: 1 | Priority: must
- [R-024] Asset positions are percentage-based relative to canvas dimensions, not fixed px | Phase: 1 | Priority: must

### Completion & Sharing
- [R-030] Completion card appears when all pieces are locked | Phase: 2 | Priority: must
- [R-031] Completion card shows elapsed time formatted as MM:SS | Phase: 2 | Priority: must
- [R-032] Player can copy a shareable URL encoding the puzzle date | Phase: 2 | Priority: must
- [R-033] Player can download a PNG screenshot of the completed canvas via html-to-image | Phase: 2 | Priority: should
- [R-034] Vercel OG image route generates a social preview card when share URL is unfurled | Phase: 2 | Priority: should
- [R-035] Player can reset the puzzle and play again from the completion card | Phase: 2 | Priority: must

### Streak & Retention
- [R-040] Consecutive days played tracked in localStorage as a streak counter | Phase: 3 | Priority: must
- [R-041] Streak is displayed on the completion card | Phase: 3 | Priority: must
- [R-042] Streak resets if a day is missed (based on UTC date comparison) | Phase: 3 | Priority: must
- [R-043] Completion state for today persisted in localStorage — revisiting shows "already played" state | Phase: 3 | Priority: must

### Layout & Responsive
- [R-050] Desktop layout: reference scene left, canvas center, tray right (or below) | Phase: 1 | Priority: must
- [R-051] Mobile layout: reference scene top, canvas middle, tray bottom — vertically stacked | Phase: 1 | Priority: must
- [R-052] Canvas scales to available viewport — percentage positions render correctly at all sizes | Phase: 1 | Priority: must
- [R-053] Drag works via both mouse and touch (dnd-kit TouchSensor configured) | Phase: 1 | Priority: must

### Infrastructure & Non-Functional
- [R-100] Lighthouse Performance ≥ 90 | Phase: all | Priority: must
- [R-101] Lighthouse Accessibility ≥ 95 — WCAG 2.1 AA | Phase: all | Priority: must
- [R-102] Works on Chrome, Firefox, Safari (last 2 versions) | Phase: all | Priority: must
- [R-103] Playable at 375px minimum viewport width | Phase: all | Priority: must
- [R-104] No backend services — pure static/edge deployment on Vercel | Phase: all | Priority: must
- [R-105] TypeScript strict mode, zero `any` types | Phase: all | Priority: must

---

## v2 Requirements (Next Milestone — Out of Scope Now)

- [R-200] Difficulty modes: Easy (large snap radius + ghost hints), Hard (no ghosts, tight snap)
- [R-201] Vercel KV leaderboard — store top times per puzzle date, show top 10
- [R-202] Kit selector — let user choose which kit's puzzle to play today
- [R-203] Piece rotation — right-click or long-press to rotate 90°
- [R-204] Sound design — distinct snap, wrong-placement, and completion sounds
- [R-205] "Yesterday's puzzle" link for players who missed a day
- [R-206] Admin-facing level builder tool using Kitbitz MCP curate_scene

---

## Explicitly Out of Scope (Never v1)

- User accounts, authentication, or server-side user data
- Native mobile app
- Multiplayer or collaborative solving
- Puzzle editor accessible to end users

---

## Requirement Status

| ID | Description | Phase | Status |
|----|-------------|-------|--------|
| R-001 | Drag piece from tray to canvas | 1 | 🔲 Planned |
| R-002 | Snap and lock on proximity | 1 | 🔲 Planned |
| R-003 | Return to tray if missed | 1 | 🔲 Planned |
| R-004 | Locked pieces immovable | 1 | 🔲 Planned |
| R-005 | Ghost outlines on canvas | 1 | 🔲 Planned |
| R-006 | Reference scene (frozen) | 1 | 🔲 Planned |
| R-007 | Entrance animation on lock | 1 | 🔲 Planned |
| R-008 | Ambient scene wake-up | 2 | 🔲 Planned |
| R-009 | Timer start/stop | 2 | 🔲 Planned |
| R-010 | Kitbitz MCP asset fetch | 1 | 🔲 Planned |
| R-011 | sessionStorage SVG cache | 1 | 🔲 Planned |
| R-012 | Graceful MCP error state | 1 | 🔲 Planned |
| R-013 | SVG normalization | 1 | 🔲 Planned |
| R-020 | 14 launch levels | 1 | 🔲 Planned |
| R-021 | Deterministic daily rotation (UTC) | 1 | 🔲 Planned |
| R-022 | Kit-based level themes | 1 | 🔲 Planned |
| R-023 | Full piece config schema | 1 | 🔲 Planned |
| R-024 | Percentage-based positions | 1 | 🔲 Planned |
| R-030 | Completion card | 2 | 🔲 Planned |
| R-031 | Elapsed time display | 2 | 🔲 Planned |
| R-032 | Copy share URL | 2 | 🔲 Planned |
| R-033 | PNG download | 2 | 🔲 Planned |
| R-034 | Vercel OG image | 2 | 🔲 Planned |
| R-035 | Reset puzzle | 2 | 🔲 Planned |
| R-040 | localStorage streak | 3 | 🔲 Planned |
| R-041 | Streak on completion card | 3 | 🔲 Planned |
| R-042 | Streak reset on missed day | 3 | 🔲 Planned |
| R-043 | Today's completion persisted | 3 | 🔲 Planned |
| R-050 | Desktop layout | 1 | 🔲 Planned |
| R-051 | Mobile stacked layout | 1 | 🔲 Planned |
| R-052 | Responsive canvas scaling | 1 | 🔲 Planned |
| R-053 | Touch drag support | 1 | 🔲 Planned |
| R-100 | Lighthouse Performance ≥ 90 | all | 🔲 Planned |
| R-101 | WCAG 2.1 AA | all | 🔲 Planned |
| R-102 | Cross-browser | all | 🔲 Planned |
| R-103 | 375px minimum | all | 🔲 Planned |
| R-104 | No backend | all | 🔲 Planned |
| R-105 | TypeScript strict | all | 🔲 Planned |

Status: 🔲 Planned | 🚧 In Progress | ✅ Done | ❌ Removed