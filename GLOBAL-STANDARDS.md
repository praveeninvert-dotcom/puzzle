# Global Engineering Standards — Kitbitz Puzzle
# This file is the master reference for Claude Code on this project.
# Read before writing any code. CLAUDE.md overrides take precedence.

---

## 1. Tech Stack (This Project)

This project deviates significantly from the global defaults. Read these overrides carefully.

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript strict mode — zero `any` types, ever
- **Styling**: Tailwind CSS v3 + CSS custom properties (see DESIGN-SYSTEM.md for tokens)
- **Components**: Custom only — no shadcn/ui installed or used
- **State**: React useState + useReducer (no Zustand, no React Query)
- **Animation**: CSS keyframes in `styles/animations.css` (no Framer Motion)
- **Drag and drop**: @dnd-kit/core + @dnd-kit/modifiers

### Backend
- **NO database** — no Prisma, no PostgreSQL, no Redis
- **NO auth** — no NextAuth, no sessions, no users
- **NO backend API routes** — except `/api/og` (Vercel OG image, edge runtime)
- **External service**: Kitbitz MCP at `https://kitbitz.art/api/mcp` (read-only, unauthenticated)

### Infrastructure
- **Deployment**: Vercel (static + edge)
- **No environment variables** required for core functionality
- **No CI/CD pipeline** for v1 — deploy from local with `vercel deploy`

---

## 2. Code Quality Non-Negotiables
TypeScript strict mode. Zero any types. Zero type assertions (as X) without comment explaining why.
ESLint + Prettier configured and passing before any commit.
No console.log in committed code. console.error is acceptable for non-fatal errors.
Every function has single responsibility.
Error boundaries: one at page root (error.tsx), one wrapping PuzzleShell.
Loading state: skeleton matching canvas+tray shape (not a spinner).
Error state: friendly message + retry button (not a blank screen).
No magic numbers: SNAP_RADIUS_DEFAULT, LEVELS_EPOCH, MCP_ENDPOINT are named constants.

---

## 3. File and Folder Conventions

See ARCHITECTURE-STANDARDS.md for full structure.

Quick rules:
- `kebab-case` for all files and folders
- `PascalCase` for React component function names
- `camelCase` for functions, variables, hooks
- `SCREAMING_SNAKE_CASE` for constants
- Co-locate test files: `use-puzzle.ts` + `use-puzzle.test.ts` in same folder

---

## 4. When to Read Each Standards File

| Situation | Read |
|-----------|------|
| Building any UI component | DESIGN-SYSTEM.md |
| Building any component with interaction | ACCESSIBILITY-STANDARDS.md |
| Structuring files or data flow | ARCHITECTURE-STANDARDS.md |
| Writing any test | TESTING-STANDARDS.md |
| Touching SVG inline rendering, OG route, localStorage | SECURITY-STANDARDS.md |
| Touching sessionStorage or localStorage | DB-DECISION-GUIDE.md |
| Starting or completing a phase | PHASE-CHECKLIST.md |

---

## 5. Decision Rules

Percentage over pixels — All piece positions are %, never px
Cache over re-fetch — SVGs are cached in sessionStorage; never re-fetch what's cached
UTC over local time — All date logic (level rotation, streak) uses UTC
Graceful over crashing — MCP failure, screenshot failure, localStorage unavailable all degrade, never crash
Inline SVG over img tag — SVGs must be inlined for html-to-image to work
CSS keyframes over JS — Piece animations are CSS, not React state transitions


---

## 6. Commit Message Format

type(scope): description

Types: feat | fix | docs | style | refactor | test | chore
Scope: puzzle, canvas, tray, timer, streak, levels, mcp, og, a11y, config, animation

Examples:
feat(levels): add city kit levels 02 and 03
feat(canvas): implement snap proximity with percentage coordinates
fix(mcp): handle prepare_asset_pack timeout gracefully
test(streak): add UTC midnight edge case tests
chore(config): configure Playwright for E2E tests


---

## 7. Performance Budget

Before marking any phase complete:
- Lighthouse Performance: ≥ 90
- Lighthouse Accessibility: ≥ 95
- LCP < 2.5s, CLS < 0.1
- No layout-triggering CSS properties in animation keyframes (use transform + opacity only)
- Single MCP call per puzzle load — batch all kitbitzIds in one prepare_asset_pack call

---

## 8. What Claude Should Never Do Without Asking
Change the coordinate system from percentage to pixels — this is non-negotiable
Add a database, ORM, or server-side persistence layer
Add authentication or user accounts
Install shadcn/ui or Framer Motion
Add Zustand or React Query
Rename animation classes in styles/animations.css (breaks level configs silently)
Restructure the Level or PieceConfig types without updating all 14+ level configs
Change the Kitbitz MCP call format without testing against live endpoint
Add any new third-party service without discussion

---

## 9. Kitbitz MCP Quick Reference

Endpoint: `https://kitbitz.art/api/mcp` (POST, no auth, Streamable HTTP)

Tools:

prepare_asset_pack — Get CDN URLs for a list of kitbitzIds (use in production code)
search_illustrations — Discover assets by keyword + kit (use during level design only)
curate_scene — Select coherent scene objects for a brief (use during level design only)
get_illustration — Get metadata for a single asset ID (use during level design only)
find_related — Find related assets (use during level design only)


Level design workflow in Claude Code:
Connect Kitbitz MCP server in Claude Code settings (URL above, Streamable HTTP, no auth)
Use curate_scene to design a coherent scene for the target kit
Use prepare_asset_pack to get stable IDs and verify SVG URLs
Design percentage positions for a 2:1 canvas (e.g., x=50, y=50 is dead center)
Output as TypeScript Level object matching types/puzzle.ts
Add to lib/levels.ts array

Kit names available: interior, city, halloween, space, ruins, garden, medieval, ocean, arctic, forest, desert, factory, festival.