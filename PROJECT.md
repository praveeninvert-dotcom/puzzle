# PROJECT.md
# GSD: Always loaded. Keep this focused and under 500 words.

---

## Vision

A daily room-decoration puzzle built on Kitbitz SVG illustrations. The player sees a target room scene and drags furniture pieces from a shuffled tray onto a canvas to match it. Correct placements snap, lock, and animate. Finish the room and the whole scene wakes up with ambient motion. A shareable completion card shows your time and a streak counter shows consecutive days played.

The problem: most browser puzzle games are either too complex (dozens of pieces, no visual feedback) or too shallow (no reason to return). This is a 2-minute daily ritual with a clear visual payoff, a streak to protect, and a social card worth posting.

No backend. No auth. Pure client-side — Vercel deploys in seconds.

---

## Target Users

**Primary**: Casual players who want a short creative break during the day. Comfort with dragging on desktop and mobile. They share results on Twitter/Mastodon if the card looks good.

**Secondary**: Kitbitz fans and illustrators who already know the SVG catalog and want to see it used interactively.

---

## Core Value Proposition

A daily puzzle that looks beautiful, takes under 5 minutes, and gives you something worth sharing — with a streak that makes skipping feel costly.

---

## Success Metrics (v1)

- 14 launch levels (two weeks before looping)
- Puzzle playable start-to-finish on desktop and mobile (375px minimum)
- Completion card shareable via URL and downloadable as PNG
- Streak persisted across sessions via localStorage
- Kitbitz MCP fetch succeeds or falls back gracefully (no white screen)
- Lighthouse Performance ≥ 90, Accessibility ≥ 95

---

## Technical Context

**Stack**: Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v3 · @dnd-kit/core · CSS keyframes
**Deployment**: Vercel
**Key dependencies**: @dnd-kit/core, @dnd-kit/modifiers, html-to-image, Kitbitz MCP (https://kitbitz.art/api/mcp)
**No database. No auth. No backend services.**

Asset positions are percentage-based (not fixed px) so the canvas scales to any viewport.
SVGs are fetched at runtime from Kitbitz MCP and cached in sessionStorage.
Daily rotation is deterministic UTC date → level index, no server needed.

---

## What We Are NOT Building (v1)

- No user accounts or server-side persistence
- No difficulty modes (easy/hard) — one mode, tuned for casual play
- No leaderboard or multiplayer
- No piece rotation mechanic
- No kit selector — puzzle theme is fixed per day
- No sound effects — stretch goal only
- No native mobile app — responsive web only

---

## Design Philosophy

Warm, tactile, and calm. The Kitbitz illustration style is hand-drawn and slightly imperfect — the UI should match that energy. Rounded corners, muted palette, generous whitespace. Animations should feel physical: pieces bounce in, lamps sway, rugs pulse. Nothing clinical.

Think a cozy game, not a productivity tool.

---

## Current State

Greenfield. Starting from scratch. A detailed technical plan exists in the project notes (puzzle-plan.md) covering types, hooks, component structure, MCP client, and a weekend build schedule. That plan is the reference — this file governs scope and vision.