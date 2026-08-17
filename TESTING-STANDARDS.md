# Testing Standards — Kitbitz Puzzle
# Focus: game logic and UI behavior. No auth, no DB, no API routes (except OG).

---

## Testing Strategy

Automated tests run on **Vitest only** — unit tests for game logic (rotation, snap math, SVG normalization, streak) and hook/component tests via Testing Library. There is no Playwright, no automated E2E runner, and no automated axe-core scanning in this project.

End-to-end flows (drag, touch, keyboard play-through, MCP error + retry) and accessibility verification (screen reader spot-checks, contrast checks, axe DevTools scans) are done manually in a real browser before a phase is marked complete. See the Manual Testing Protocol below for the per-phase checklist.

---

## Philosophy

Write tests for: snap calculation, UTC rotation, streak persistence, SVG normalization, piece state machine.
Skip tests for: pure rendering, animation timing, visual feel, and anything that requires a real browser or human judgment (drag gestures, touch, screen readers) — that's the Manual Testing Protocol's job.

---

## Test Stack

```bash
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], globals: true },
})

// src/test/setup.ts
import '@testing-library/jest-dom'
const storageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v },
    removeItem: (k: string) => { delete store[k] },
    clear: () => { store = {} },
  }
})()
Object.defineProperty(window, 'sessionStorage', { value: storageMock })
Object.defineProperty(window, 'localStorage', { value: storageMock })
```

---

## Unit Tests — Game Logic

```typescript
// lib/levels.test.ts
describe('computeLevelIndex', () => {
  it('returns the same index for the same UTC date regardless of local timezone', () => {
    const a = computeLevelIndex(new Date('2026-08-16T23:59:59+05:30'), 14)
    const b = computeLevelIndex(new Date('2026-08-16T00:00:01-08:00'), 14)
    expect(a).toBe(b)
  })
  it('returns a different index the next UTC day', () => {
    const today = computeLevelIndex(new Date('2026-08-16T00:00:00Z'), 14)
    const tomorrow = computeLevelIndex(new Date('2026-08-17T00:00:00Z'), 14)
    expect(today).not.toBe(tomorrow)
  })
  it('loops back after all levels exhausted', () => {
    expect(() => computeLevelIndex(new Date('2030-01-01T00:00:00Z'), 14)).not.toThrow()
  })
})
```

`computeLevelIndex` is a pure function of `(date, levelCount)`, independent of the live `LEVELS` array. That kept the rotation math testable while the level roster was still small in Phase 1 (1 of the eventual 14 levels) — a test that asserted `getTodaysLevel()` returns a *different* level on two different days would have been false by construction before Phase 2's 14-level roster landed. `getTodaysLevel()` itself is a thin wrapper (`LEVELS[computeLevelIndex(new Date(), LEVELS.length)]`) and doesn't need its own rotation tests — it's covered indirectly once `computeLevelIndex` is trusted.

**Pin system time before asserting on `getTodaysLevel()` or `computeLevelIndex()`.** Now that the roster spans 14 levels across 5 kits (Phase 2), calling `getTodaysLevel()` without `vi.setSystemTime(...)` first and then asserting anything about the returned level's `id`, `kit`, or `name` is flaky — the result depends on which real-world day the test happens to run. Always pin the date first, and when asserting *which* level came back, compute the expected index with `computeLevelIndex(pinnedDate, LEVELS.length)` and compare against `LEVELS[expectedIndex]` rather than hard-coding an id/kit.

```typescript
// lib/kitbitz.test.ts
describe('normalizeSVG', () => {
  it('strips <script> tags', () => {
    expect(normalizeSVG('<svg><script>alert(1)</script><rect /></svg>')).not.toContain('<script>')
  })
  it('enforces width and height 100%', () => {
    const result = normalizeSVG('<svg width="200" height="100"><rect /></svg>')
    expect(result).toContain('width="100%"')
    expect(result).toContain('height="100%"')
  })
  it('returns valid SVG if input is malformed', () => {
    expect(normalizeSVG('not svg at all')).toContain('<svg')
  })
})

// lib/streak.test.ts
describe('streak', () => {
  beforeEach(() => localStorage.clear())
  it('initializes at 0', () => {
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })
  })
  it('increments on consecutive UTC days', () => {
    vi.setSystemTime(new Date('2026-08-15T12:00:00Z'))
    setStreak()
    vi.setSystemTime(new Date('2026-08-16T12:00:00Z'))
    setStreak()
    expect(getStreak().count).toBe(2)
  })
  it('resets if a day is skipped', () => {
    vi.setSystemTime(new Date('2026-08-14T12:00:00Z'))
    setStreak()
    vi.setSystemTime(new Date('2026-08-16T12:00:00Z'))
    setStreak()
    expect(getStreak().count).toBe(1)
  })
  it('does not double-increment same day', () => {
    vi.setSystemTime(new Date('2026-08-16T09:00:00Z'))
    setStreak()
    vi.setSystemTime(new Date('2026-08-16T20:00:00Z'))
    setStreak()
    expect(getStreak().count).toBe(1)
  })
})
```

---

## Hook Tests — State Machine

```typescript
// hooks/use-puzzle.test.ts
describe('usePuzzle', () => {
  it('initializes all pieces as tray state', () => {
    const { result } = renderHook(() => usePuzzle(mockLevel))
    Object.values(result.current.state.pieces).forEach(s => expect(s).toBe('tray'))
  })
  it('locks piece when dropped within snapRadius', () => {
    const { result } = renderHook(() => usePuzzle(mockLevel))
    const piece = mockLevel.pieces[0]
    act(() => result.current.dropPiece(piece.id, piece.target.x, piece.target.y))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
    expect(result.current.state.lockedCount).toBe(1)
  })
  it('keeps piece as placed when dropped outside snapRadius', () => {
    const { result } = renderHook(() => usePuzzle(mockLevel))
    act(() => result.current.dropPiece(mockLevel.pieces[0].id, 0, 0))
    expect(result.current.state.pieces[mockLevel.pieces[0].id]).toBe('placed')
  })
  it('marks complete when all pieces locked', () => {
    const { result } = renderHook(() => usePuzzle(mockLevel))
    act(() => {
      mockLevel.pieces.forEach(p => result.current.dropPiece(p.id, p.target.x, p.target.y))
    })
    expect(result.current.state.complete).toBe(true)
  })
  it('does not allow locked piece to be dragged', () => {
    const { result } = renderHook(() => usePuzzle(mockLevel))
    const piece = mockLevel.pieces[0]
    act(() => result.current.dropPiece(piece.id, piece.target.x, piece.target.y))
    act(() => result.current.startDrag(piece.id))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
  })
  it('keyboardPlace snaps directly to target and locks, regardless of current position', () => {
    const { result } = renderHook(() => usePuzzle(mockLevel))
    const piece = mockLevel.pieces[0]
    act(() => result.current.keyboardPlace(piece.id))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
    expect(result.current.state.positions[piece.id]).toEqual({ x: piece.target.x, y: piece.target.y })
  })
})

// hooks/use-timer.test.ts
describe('useTimer', () => {
  it('does not start until startTimer called', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTimer())
    vi.advanceTimersByTime(5000)
    expect(result.current.elapsed).toBe(0)
  })
  it('formats 75s as "1:15"', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(75000))
    expect(result.current.formattedTime).toBe('1:15')
  })
  it('stops tracking after stopTimer', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(2000))
    act(() => result.current.stopTimer())
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.elapsed).toBeCloseTo(2000, -2)
  })
})
```

---

## Manual Testing Protocol

E2E and accessibility behavior are verified by hand in a real browser, not by an automated E2E runner. Run the relevant checklist below before marking a phase complete, and treat a failed item as blocking — fix it or explicitly note the exception in the phase's exit-criteria discussion, don't ship past it silently.

### Phase 1 — Foundation + Puzzle Mechanic

- [ ] **Drag**: each of the 5 tray pieces can be dragged to its target and locks in place with its entrance animation
- [ ] **Touch**: drag works on a real touch device or emulator at 375px width — no accidental scroll-hijack; `delay: 100 / tolerance: 5` feels right, not laggy or trigger-happy
- [ ] **Keyboard**: Tab reaches the first tray piece, Enter locks it, and focus moves to the next unplaced piece automatically — repeat until all 5 pieces are placed with no mouse involvement
- [ ] **MCP error + retry**: block `kitbitz.art` and `raw.githubusercontent.com` in devtools (or a proxying tool) — a friendly error state appears with a Retry button, and Retry recovers once the block is lifted
- [ ] **Responsive**: layout is correct at 375px (stacked), 768px, and 1280px (3-column)
- [ ] **Screen reader spot-check**: VoiceOver (or equivalent) announces the skip link, tray piece labels, and snap events via the `aria-live` region
- [ ] **Contrast**: spot-check the text/background pairs in ACCESSIBILITY-STANDARDS.md's contrast checklist using devtools

### Phase 2 — Level Library + Completion Flow

- [ ] All 14 levels load without console errors and render correctly at 375px, 768px, 1280px
- [ ] Timer starts on first drag, stops on final lock, and displays MM:SS correctly
- [ ] Completion card shows on `state.complete`, traps focus, and Escape returns focus to the canvas
- [ ] Copy link writes to the clipboard and shows "Copied!" feedback
- [ ] PNG download works; if `html-to-image` fails, the card still shows without crashing
- [ ] OG image renders correctly when the share URL is pasted into Slack or Twitter
- [ ] Visiting the next UTC day shows a different level

### Phase 3 — Streak + Persistence

- [ ] Play on consecutive days (or simulate via system clock) — streak increments correctly
- [ ] Skip a day — streak resets to 1 on the next play
- [ ] Revisit a completed puzzle the same day — completion card shows immediately
- [ ] Clear localStorage — streak resets cleanly, no crash
- [ ] Private/incognito mode with storage disabled — game still works, streak shows 0

### Phase 4 — Polish & Performance

- [ ] Lighthouse Performance ≥ 90, Accessibility ≥ 95 (desktop and mobile)
- [ ] Full keyboard play-through on all 14 levels
- [ ] VoiceOver spot-check (macOS Safari)
- [ ] Cross-browser drag: Chrome, Firefox, Safari desktop; iOS Safari and Android Chrome touch
- [ ] No console errors across any of the 14 levels

---

## Test Helpers

```typescript
// src/test/helpers.ts
export function buildMockLevel(): Level {
  return {
    id: 'test-level-01',
    kit: 'interior-kit',
    name: 'Test Room',
    backgroundClass: 'bg-[#e8ddd2]',
    pieces: [
      {
        id: 'chair',
        label: 'Chair',
        kitbitzId: 'interior-kit:ChairTest@2x',
        svgUrl: '',
        target: { x: 50, y: 50, w: 10, h: 15 },
        snapRadius: 5,
        animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
      },
    ],
  }
}
export const mockSVGs: Record<string, string> = {
  'interior-kit:ChairTest@2x': '<svg width="100%" height="100%"><rect fill="#ccc" width="100" height="100"/></svg>',
}
```

Kitbitz asset IDs always follow the real catalog format `[kit-slug]-kit:AssetName@2x` (e.g. `interior-kit:ArmchairFront-Textile-V-M-Teal500@2x`) — never the placeholder `interior-armchair-purple` style. Never invent an ID: retrieve real ones via `search_illustrations` / `curate_scene` / `get_illustration` against the live MCP endpoint, and use that exact string.

---

## Phase Testing Requirements

| Phase | Automated (Vitest) | Manual |
|-------|---------------------|--------|
| 1 | Unit: snap, level rotation (`computeLevelIndex`), SVG normalize. Hook: `usePuzzle` (including `keyboardPlace`), `useKitbitz`. Component: `PiecesTray`, `DraggablePiece`. | Drag, touch, keyboard play-through, MCP error + retry, responsive layout, screen reader spot-check, contrast — see Manual Testing Protocol above |
| 2 | `levels.test.ts`: LEVELS-array integrity (14 levels, unique ids, kit distribution, animation classes) + deterministic `getTodaysLevel` (system time always pinned). `use-timer.test.ts`: start/stop/format (incl. M:SS edge cases)/double-start guard/reset. `share.test.ts`: `encodePuzzleURL` format, `captureSceneImage` null-on-failure. `completion-card.test.tsx`: elapsed time, copy-link clipboard write, Escape → onReset, reset button, PNG button shown/hidden by capture result. | Completion flow, copy link, PNG download, OG image unfurl, next-day rotation |
| 3 | Unit: streak all edge cases. Hook: `useStreak`. | Streak across real/simulated days, localStorage-cleared reset, private-mode fallback |
| 4 | — | Lighthouse, cross-browser drag, full keyboard play-through, VoiceOver spot-check |

```bash
npm run test        # Vitest
npm run type-check  # tsc --noEmit
```

---

## Coverage Targets

```
Statements: 70%+  Branches: 65%+  Functions: 75%+

90%+ required:
  lib/levels.ts       — rotation logic
  lib/streak.ts       — persistence logic
  hooks/use-puzzle.ts — game state machine
```
