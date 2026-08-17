# Quick Reference — Kitbitz Puzzle
# Commands, workflows, and decision shortcuts for Claude Code sessions.

---

## GSD Mental Model

GSD solves context rot. This project's CLAUDE.md + standards files are pre-loaded context —
Claude Code knows the coordinate system, animation approach, MCP pattern, and stack before you type.

---

## Claude Code Session Startup

```bash
claude --dangerously-skip-permissions
/gsd:map-codebase   # First time only
/gsd:progress       # Check current state
```

Connect Kitbitz MCP before level design:
- Name: Kitbitz
- URL: `https://kitbitz.art/api/mcp`
- Transport: Streamable HTTP
- Auth: None

---

## Phase Workflow

```bash
/gsd:discuss-phase 1
/gsd:plan-phase 1
/gsd:execute-phase 1
/gsd:verify-work 1
# Then run PHASE-CHECKLIST.md manually
/clear
/gsd:discuss-phase 2
```

---

## Level Design Prompt (copy into Claude Code)

Connect to the Kitbitz MCP at https://kitbitz.art/api/mcp (Streamable HTTP, no auth).

Use curate_scene to select 5-7 objects from the [interior/city/halloween/space] kit
that make a coherent, visually interesting scene together.

Use prepare_asset_pack to get stable IDs and SVG CDN URLs for each selected object.

Design target positions for a 2:1 canvas (coordinate space: x 0–100, y 0–50).
Positions are PERCENTAGES of canvas dimensions — not pixels.

For each piece assign:

entrance animation: one of anim-bounce-in, anim-settle, anim-drop-in, anim-slide-up, anim-spin-in
ambient animation: one of anim-sway, anim-breathe, anim-pulse-soft, anim-none
snapRadius: 4–6 (percentage of canvas width)

Output a complete TypeScript Level object:

interface Level {
id: string // [kit]-[scene]-[NN]
kit: string
name: string // evocative, human-readable
backgroundClass: string // Tailwind bg class, warm palette
pieces: PieceConfig[]
}

interface PieceConfig {
id: string // short object name
label: string // for aria-label
kitbitzId: string // stable Kitbitz asset ID
svgUrl: string // leave as empty string ''
target: { x: number; y: number; w: number; h: number } // all percentages
snapRadius: number // % of canvas width
animation: { entrance: string; ambient: string }
}


---

## Running Tests

```bash
npm run test        # Vitest (watch)
npm run test:run    # Vitest (CI)
npm run test:e2e    # Playwright E2E
npm run test:a11y   # axe-core scan
npm run type-check  # tsc --noEmit
npm run lint        # ESLint
npm run dev         # localhost:3000
npm run build       # Production build
```

---

## When Things Go Wrong

```bash
/gsd:debug "describe the problem"
/gsd:progress
git log --oneline
git revert [commit-hash]
```

---

## Key File Locations

lib/levels.ts ← All 14 level configs + getTodaysLevel()
lib/kitbitz.ts ← MCP client
lib/streak.ts ← localStorage streak logic
lib/share.ts ← URL encoding + html-to-image capture
types/puzzle.ts ← All shared types
styles/animations.css ← All @keyframes + animation classes
hooks/use-puzzle.ts ← Core game state machine
hooks/use-kitbitz.ts ← Asset loading + cache
hooks/use-timer.ts ← Timer
hooks/use-streak.ts ← Streak persistence
app/api/og/route.tsx ← Vercel OG image


---

## Common Mistakes

**Fixed pixels** — Always %. `target: { x: 420 }` is wrong.
**Re-fetching SVGs** — Cache in sessionStorage. One MCP call per puzzle load.
**Local date** — `getUTCDateString()` only, never `toLocaleDateString()`.
**Raw SVG inline** — Always `normalizeSVG()` before `dangerouslySetInnerHTML`.
**Installing shadcn/Framer Motion** — Neither is in this project. Don't add them.
**Forgetting aria-hidden on ghost outlines** — They're decorative.
**Not clearing context between phases** — `/clear` before every new phase.

---

## Milestone Finish

```bash
/gsd:audit-milestone
/gsd:complete-milestone
vercel deploy --prod
```