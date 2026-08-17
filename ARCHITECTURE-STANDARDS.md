md
# Architecture Standards — Kitbitz Puzzle
# Project structure, naming conventions, and data flow patterns.
# This project has NO database, NO auth, NO API routes (except /api/og edge function).

---

## Project Structure

kitbitz-puzzle/
├── CLAUDE.md ← Claude Code context (auto-loaded)
├── PROJECT.md ← Vision and scope
├── REQUIREMENTS.md ← Traceable requirements
├── ROADMAP.md ← Phase breakdown
│
├── src/
│ ├── app/
│ │ ├── layout.tsx ← Root layout — skip link, metadata, font
│ │ ├── page.tsx ← Main puzzle page (server component shell)
│ │ ├── error.tsx ← Root error boundary (MCP down, SVG crash)
│ │ ├── globals.css ← Tailwind base + CSS custom properties
│ │ └── api/
│ │ └── og/
│ │ └── route.tsx ← Vercel OG edge function (share previews)
│ │
│ ├── components/
│ │ ├── puzzle/ ← All puzzle-specific components
│ │ │ ├── puzzle-canvas.tsx ← Drop zone, ghost outlines, locked pieces
│ │ │ ├── puzzle-canvas.test.tsx
│ │ │ ├── pieces-tray.tsx ← Shuffled draggable piece grid
│ │ │ ├── pieces-tray.test.tsx
│ │ │ ├── draggable-piece.tsx ← dnd-kit draggable SVG wrapper
│ │ │ ├── draggable-piece.test.tsx
│ │ │ ├── reference-scene.tsx ← Frozen target room (aria-hidden)
│ │ │ ├── reference-scene.test.tsx
│ │ │ ├── completion-card.tsx ← Modal shown on all pieces locked
│ │ │ ├── completion-card.test.tsx
│ │ │ ├── timer-display.tsx ← Live elapsed time MM:SS
│ │ │ └── index.ts ← Barrel export
│ │ │
│ │ └── ui/ ← Generic reusable components (no shadcn)
│ │ ├── error-state.tsx ← Friendly error with retry
│ │ ├── loading-skeleton.tsx ← Canvas + tray skeleton during asset fetch
│ │ └── index.ts
│ │
│ ├── hooks/
│ │ ├── use-puzzle.ts ← Core game state machine
│ │ ├── use-puzzle.test.ts
│ │ ├── use-kitbitz.ts ← MCP fetch, SVG normalize, sessionStorage cache
│ │ ├── use-kitbitz.test.ts
│ │ ├── use-timer.ts ← Start/stop/elapsed, formatted MM:SS
│ │ ├── use-timer.test.ts
│ │ ├── use-streak.ts ← localStorage streak read/write/reset
│ │ └── use-streak.test.ts
│ │
│ ├── lib/
│ │ ├── kitbitz.ts ← MCP client (callMCP, getSVGMarkup, searchKitbitz)
│ │ ├── kitbitz.test.ts
│ │ ├── levels.ts ← All 14 level configs + getTodaysLevel()
│ │ ├── levels.test.ts
│ │ ├── share.ts ← encodePuzzleURL, captureSceneImage
│ │ ├── share.test.ts
│ │ ├── streak.ts ← getStreak, setStreak, resetStreak (localStorage)
│ │ ├── streak.test.ts
│ │ └── utils/
│ │ ├── cn.ts ← clsx + tailwind-merge
│ │ └── svg-normalize.ts ← Strip <script>, enforce width/height 100%
│ │
│ ├── types/
│ │ └── puzzle.ts ← PieceConfig, Level, PuzzleState, PieceState
│ │
│ └── test/
│ ├── setup.ts ← Vitest + Testing Library setup
│ └── helpers.ts ← Mock level, mock SVG, mock sessionStorage
│
├── styles/
│ └── animations.css ← All @keyframes + animation classes
│
├── public/
│ └── (static assets only — no SVG files, those come from Kitbitz MCP)
│
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
└── package.json


---

## Naming Conventions

### Files and Folders

kebab-case → All files and folders
PascalCase → React component function names inside files
camelCase → Functions, variables, hooks, lib exports
SCREAMING_SNAKE → Constants


### Component and Hook Naming

Puzzle components → [name].tsx under src/components/puzzle/
Generic UI → [name].tsx under src/components/ui/
Hooks → use-[name].ts
Library modules → [name].ts under src/lib/
Animation classes → .anim-[action] (e.g., .anim-bounce-in, .anim-sway)
Level IDs → [kit]-[scene]-[index] (e.g., interior-living-01)
Piece IDs → [object-name] within a level (e.g., armchair, sofa)
Kitbitz asset IDs → the real catalog format is [kit-slug]-kit:AssetName@2x (e.g., interior-kit:ArmchairFront-Textile-V-M-Teal500@2x) — always retrieve the exact ID live via search_illustrations / curate_scene / get_illustration against the MCP endpoint, never guess or hand-write one


### Variables and Functions

Boolean variables → is*, has*, can* (isLocked, hasAllPiecesPlaced, canDrag)
Event handlers → handle* or on* (handleDragEnd, onPieceLocked)
Async functions → verb + noun (fetchSVGMarkup, getTodaysLevel)
Constants → ALL_CAPS (MCP_ENDPOINT, SNAP_RADIUS_DEFAULT)


---

## Data Flow Architecture

### Component Tree

app/page.tsx (Server Component — minimal shell)
└── PuzzleShell (Client Component — 'use client')
├── useKitbitz() — fetch + cache SVGs for today's level
├── usePuzzle(level) — game state machine
├── useTimer() — elapsed time
├── useStreak() — localStorage streak
│
├── ReferenceScene — frozen target room (aria-hidden, decorative)
├── PuzzleCanvas — drop zone + DndContext
│ ├── GhostOutline × N — dashed target positions
│ └── PlacedPiece × N — locked SVG pieces
├── PiecesTray — draggable piece grid
│ └── DraggablePiece × N
├── TimerDisplay — live MM:SS
└── CompletionCard — shown when state.complete === true


### Server vs Client Split

Server Component (page.tsx):
✓ Render HTML shell + metadata
✗ No data fetching — puzzle loads client-side (MCP is a browser fetch)
✗ No localStorage access

Client Component (PuzzleShell and below — 'use client' at PuzzleShell only):
✓ All game state
✓ dnd-kit drag context
✓ MCP fetch, sessionStorage, localStorage
✓ Canvas ref for html-to-image


### State Management

useKitbitz → svgs: Record<kitbitzId, string>, isLoading, error
usePuzzle → pieces: Record<pieceId, PieceState>, positions, lockedCount, complete
useTimer → elapsed: number, isRunning, formattedTime: string
useStreak → streak: number, lastPlayedDate, todayComplete


### Piece State Machine

tray → dragging → placed (missed snap)
→ locked (hit snap zone) ← terminal, immovable
placed → dragging (can retry)
locked → (no transitions)


---

## Coordinate System (Critical)

**All target positions are percentages (0–100), not pixels.**

```typescript
// CORRECT
target: { x: 65.6, y: 50.0, w: 14.0, h: 26.2 }

// WRONG — breaks on every non-author screen
target: { x: 420, y: 160, w: 90, h: 84 }
```

Convert to pixels at render time:
```typescript
const canvasRect = canvasRef.current.getBoundingClientRect()
const pxX = (piece.target.x / 100) * canvasRect.width
const pxY = (piece.target.y / 100) * canvasRect.height
```

Canvas aspect ratio is always 2:1. Enforce in CSS:
```css
.puzzle-canvas { aspect-ratio: 2 / 1; width: 100%; }
```

Snap radius is also percentage-based (% of canvas width):
```typescript
snapRadius: 4.5  // 4.5% of canvas width
```

---

## Asset Pipeline

Level config (levels.ts)
kitbitzId: 'interior-kit:ArmchairFront-Textile-V-M-Teal500@2x'
↓
useKitbitz hook

Check sessionStorage for cached SVG
If miss: POST to https://kitbitz.art/api/mcp
{ tool: 'prepare_asset_pack', params: { ids: [...], format: 'svg' } }
Get CDN URL → fetch raw SVG text
Normalize: strip <script>, set width/height 100%
Cache in sessionStorage keyed by kitbitzId
Return Record<kitbitzId, svgMarkup>
↓
PuzzleCanvas / PiecesTray
dangerouslySetInnerHTML={{ __html: svgs[piece.kitbitzId] }}

---

## Error Handling

MCP fetch fails → useKitbitz error → ErrorState component + retry button
SVG normalization fails → return placeholder SVG, log error, don't crash
html-to-image fails → fall back to text-only completion card
localStorage unavail. → useStreak returns defaults (streak=0), no crash
sessionStorage full → catch QuotaExceededError, skip cache, fetch fresh


---

## Environment Variables

```bash
# .env.example — only one optional var
NEXT_PUBLIC_APP_URL="https://kitbitz-puzzle.vercel.app"
```

No secrets. No server-side env vars required.