# Kitbitz Puzzle

A daily room-decoration drag-and-drop puzzle built with [Kitbitz](https://kitbitz.art) hand-drawn SVG illustrations. Every day (UTC), a new room rotates in from a 14-level library — drag 5–7 furniture pieces onto their ghost outlines, watch the room wake up with ambient animations once it's complete, and share your time. There's no account, no database, and no server beyond a single edge function for share-link previews — everything happens in the browser, with just a streak counter persisted to `localStorage`.

## Running locally

```bash
git clone <this-repo>
cd puzzle
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). There's nothing to configure — no `.env` file is required for the app to run (see [Environment variables](#environment-variables) below for the one optional exception).

Other useful scripts:

```bash
npm run build       # production build
npm run start       # serve the production build
npm run type-check  # tsc --noEmit
npm run lint        # eslint .
npm run test         # vitest run — unit/hook/component tests
npm run test:e2e    # playwright test — cross-browser E2E (chromium, firefox, webkit, mobile-safari, mobile-chrome)
npm run test:a11y   # playwright test playwright/tests/a11y.spec.ts — axe-core WCAG2A/AA scans
npm run analyze      # ANALYZE=true next build — opens the bundle analyzer report
```

## How it works

**No backend.** The puzzle is entirely client-side except `/api/og`, a Vercel OG edge function that renders share-link preview images. There's no database, no auth, and no server-side puzzle state.

**Today's level** is picked deterministically from `lib/levels.ts`'s 14-level roster by `getTodaysLevel()`, which buckets the *UTC* calendar date (not the visitor's local date) into a level index — a player in UTC+5:30 and a player in UTC-8 see the same puzzle on the same UTC day.

**Piece positions are percentages**, not pixels — every `target: { x, y, w, h }` is 0–100, a percentage of the puzzle canvas's fixed 2:1 aspect ratio, converted to pixels at render time from the canvas's actual bounding box. This is what keeps the layout correct from a 375px phone up to a 1280px desktop.

**In-progress puzzle state doesn't persist.** Refreshing the page resets the current puzzle by design — only your streak and today's completion status survive a reload (see below). "Continue where I left off" is intentionally a v2 feature, not a bug.

## Adding a new level

Levels live in `src/lib/levels.ts` as `Level` objects (see `src/types/puzzle.ts` for the exact shape) pushed into the `LEVELS` array. To design one:

1. **Connect to the Kitbitz MCP** at `https://kitbitz.art/api/mcp` (Streamable HTTP, no auth) — in Claude Code, add it as an MCP server so you can design levels interactively.
2. **`curate_scene`** — pick 5–7 objects from one of Kitbitz's 13 kits (interior, city, halloween, space, ruins, etc.) that make a coherent scene.
3. **`prepare_asset_pack`** — resolve those objects to their stable Kitbitz catalog IDs and CDN SVG URLs. Kitbitz asset IDs follow the real catalog format `[kit-slug]-kit:AssetName@2x` (e.g. `interior-kit:ArmchairFront-Textile-V-M-Teal500@2x`) — always pull the exact ID live from the MCP, never hand-write one.
4. **Design target positions** as percentages (0–100) for a 100×50 (2:1) coordinate space — this is the non-negotiable part; fixed pixel positions break on every screen that isn't your monitor.
5. **Assign animations** — an entrance class (played once, on lock) and an ambient class (looped, once the whole scene is complete) per piece, both defined in `styles/animations.css`. Renaming an existing animation class breaks every level that references it by string, so only add new ones.
6. **Add the `Level` object** to `LEVELS` in `lib/levels.ts`.

Don't restructure the `Level` type or rename its fields without updating all 14+ existing level configs in the same change — several fields (`kitbitzId`, animation class names) are referenced by string elsewhere and fail silently if they drift.

## How the MCP client works

`src/lib/kitbitz.ts` talks to the Kitbitz MCP over a single tool: `prepare_asset_pack`, called once per puzzle load (batched across all of that level's pieces, not one call per piece) via `getSVGMarkup()`:

1. `POST https://kitbitz.art/api/mcp` with a JSON-RPC `tools/call` body (`{ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'prepare_asset_pack', arguments: { assetIds, preferredFormat: 'svg' } } }`) — no auth headers, the endpoint is public and read-only.
2. The response resolves each asset ID to a CDN `sourceUrl` (currently `raw.githubusercontent.com`); each URL is fetched for its raw SVG text.
3. Each SVG is normalized (`lib/utils/svg-normalize.ts` strips `<script>` tags and forces `width`/`height` to `100%`) and cached in `sessionStorage`, keyed by asset ID, so a level's assets are fetched from the network at most once per browser session.
4. `useKitbitz` (the hook wrapping all of this) surfaces `{ svgs, isLoading, error, retry }` — a failed or unreachable MCP degrades to a friendly error state with a retry button rather than a blank page or a crash.

Level *design* also uses `search_illustrations` and `curate_scene`, but those are author-time-only tools — the shipped app calls `prepare_asset_pack` exclusively, at runtime.

## Environment variables

```bash
NEXT_PUBLIC_APP_URL="https://kitbitz-puzzle.vercel.app"   # optional
```

That's the only variable the app reads (see `.env.example`), and it's optional: it's used to build absolute share URLs (see below); without it, share links fall back to `window.location.origin`, which is fine for local dev but should be set in production so shared links don't point at a preview deployment's URL. There are no secrets and nothing server-side depends on an env var — `next.config.ts`'s CSP headers are static, not environment-driven (dev mode adds `'unsafe-eval'` to `script-src` only because Next's HMR runtime needs it; the deployed CSP is unaffected).

## How the streak works

`src/lib/streak.ts` keeps a single `localStorage` record (`{ count, lastPlayedDate, todayComplete }`, key `kitbitz-streak`) updated by `setStreak()` whenever a puzzle is completed:

- If `lastPlayedDate` is **today** (UTC) — already played today, just flip `todayComplete` on; the count doesn't move.
- If `lastPlayedDate` is **yesterday** (UTC) — the streak continues: increment `count`, advance `lastPlayedDate`.
- Otherwise (a day or more was skipped, or this is the first play ever) — the streak resets to `1`.

All reads validate the stored shape and silently fall back to a zeroed default on missing/corrupt data or a `localStorage` write failure (private browsing, storage quota) — the game always stays playable, it just won't remember your streak in that case. On load, if `todayComplete` is already `true`, `PuzzleShell` shows the completion card immediately instead of a fresh puzzle; "Play again" resets the puzzle for that session without touching the stored streak.

## How share works

The completion card's **Copy link** button builds a URL via `encodePuzzleURL()` (`lib/share.ts`): `{NEXT_PUBLIC_APP_URL or window.location.origin}/?puzzle={UTC date}`, plus the level name as a query param, written to the clipboard with a 2-second "Copied!" confirmation. **Download PNG** captures the completed canvas element with `html-to-image`'s `toPng()`; if that fails (cross-origin taint, unsupported browser) it fails silently and the download button just doesn't render — the completion card never crashes because of it. `src/app/api/og/route.tsx` is a Vercel OG edge function that renders a preview image for whatever share URL gets pasted into Slack/Twitter/etc., sanitizing every param it reads.
