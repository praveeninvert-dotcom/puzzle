# Testing Standards — Kitbitz Puzzle
# Focus: game logic and UI behavior. No auth, no DB, no API routes (except OG).

---

## Philosophy

Write tests for: snap calculation, UTC rotation, streak persistence, SVG normalization, piece state machine.
Skip tests for: pure rendering, animation timing, visual feel.

---

## Test Stack

```bash
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
npm install -D @playwright/test @axe-core/playwright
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
describe('getTodaysLevel', () => {
  it('returns same level for same UTC date regardless of local timezone', () => {
    vi.setSystemTime(new Date('2026-08-16T23:59:59+05:30'))
    const levelA = getTodaysLevel()
    vi.setSystemTime(new Date('2026-08-16T00:00:01-08:00'))
    const levelB = getTodaysLevel()
    expect(levelA.id).toBe(levelB.id)
  })
  it('returns different level next UTC day', () => {
    vi.setSystemTime(new Date('2026-08-16T00:00:00Z'))
    const today = getTodaysLevel()
    vi.setSystemTime(new Date('2026-08-17T00:00:00Z'))
    const tomorrow = getTodaysLevel()
    expect(today.id).not.toBe(tomorrow.id)
  })
  it('loops back after all levels exhausted', () => {
    vi.setSystemTime(new Date('2030-01-01T00:00:00Z'))
    expect(() => getTodaysLevel()).not.toThrow()
  })
})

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

## E2E Tests

```typescript
// playwright/tests/puzzle.spec.ts
test('keyboard-only: can complete puzzle without mouse', async ({ page }) => {
  await page.goto('/')
  await page.waitForSelector('[aria-label*="drag"]')
  const count = await page.locator('[data-testid="tray-piece"]').count()
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
  }
  await expect(page.getByRole('dialog', { name: /room complete/i })).toBeVisible()
})

test('completion card shows time and streak', async ({ page }) => {
  await page.goto('/?autoComplete=true')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByText(/\d:\d{2}/)).toBeVisible()
})

test('MCP error shows friendly error state', async ({ page }) => {
  await page.route('**/api/mcp', route => route.abort())
  await page.goto('/')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('button', { name: /retry/i })).toBeVisible()
})

test('reset returns to fresh puzzle state', async ({ page }) => {
  await page.goto('/?autoComplete=true')
  await page.click('button:has-text("Play again")')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  const count = await page.locator('[data-testid="tray-piece"]').count()
  expect(count).toBeGreaterThan(0)
})
```

---

## Test Helpers

```typescript
// src/test/helpers.ts
export function buildMockLevel(): Level {
  return {
    id: 'test-level-01',
    kit: 'interior',
    name: 'Test Room',
    backgroundClass: 'bg-[#e8ddd2]',
    pieces: [
      {
        id: 'chair',
        label: 'Chair',
        kitbitzId: 'interior-chair-test',
        svgUrl: '',
        target: { x: 50, y: 50, w: 10, h: 15 },
        snapRadius: 5,
        animation: { entrance: 'anim-bounce-in', ambient: 'anim-breathe' },
      },
    ],
  }
}
export const mockSVGs: Record<string, string> = {
  'interior-chair-test': '<svg width="100%" height="100%"><rect fill="#ccc" width="100" height="100"/></svg>',
}
```

---

## Phase Testing Requirements

| Phase | Required |
|-------|----------|
| 1 | Unit: snap, level rotation, SVG normalize. Hook: usePuzzle, useKitbitz. Component: PiecesTray, DraggablePiece. E2E: keyboard play-through, MCP error. A11y: initial + mid-game. |
| 2 | Unit: share URL, timer format. Hook: useTimer. Component: CompletionCard. E2E: completion, copy, reset. |
| 3 | Unit: streak all edge cases. Hook: useStreak. E2E: streak on card. |
| 4 | E2E: spot-check 3–4 levels. A11y: completion state. Cross-browser drag confirmed. |

```bash
npm run test        # Vitest
npm run test:e2e    # Playwright
npm run test:a11y   # axe-core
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
DB-DECISION-GUIDE.md
md
# Storage Decision Guide — Kitbitz Puzzle
# No database. Two client-side stores: sessionStorage (SVG cache) and localStorage (streak).

---

## There Is No Database

No Prisma, no PostgreSQL, no Redis, no server-side data store.
If you find yourself reaching for a database, stop — it's out of scope for v1.

---

## sessionStorage — SVG Asset Cache

Key format: `svg:{kitbitzId}` (e.g., `"svg:interior-armchair-purple"`)
Value: normalized SVG markup string

Write after normalizing, read before any MCP call, never explicitly cleared (auto-clears on tab close).

```typescript
// Write
sessionStorage.setItem(`svg:${kitbitzId}`, normalizedSVG)

// Read
const cached = sessionStorage.getItem(`svg:${kitbitzId}`)
if (cached && cached.startsWith('<svg')) return cached

// Error handling
try {
  sessionStorage.setItem(`svg:${kitbitzId}`, svg)
} catch {
  console.error('[SVG cache] QuotaExceededError — continuing without cache')
}
```

---

## localStorage — Streak and Completion State

```typescript
interface StreakData {
  count: number
  lastPlayedDate: string | null  // UTC 'YYYY-MM-DD' or null
  todayComplete: boolean
}
// Key: 'kitbitz-streak'
```

Write once on puzzle completion. Never on reset.

```typescript
export function setStreak(): void {
  const current = getStreak()
  const todayUTC = getUTCDateString()

  if (current.lastPlayedDate === todayUTC) {
    writeStreak({ ...current, todayComplete: true })
    return
  }

  const isConsecutive = current.lastPlayedDate === getUTCYesterdayString()
  writeStreak({
    count: isConsecutive ? current.count + 1 : 1,
    lastPlayedDate: todayUTC,
    todayComplete: true,
  })
}
```

Read with full validation:
```typescript
export function getStreak(): StreakData {
  try {
    const raw = localStorage.getItem('kitbitz-streak')
    if (!raw) return DEFAULT_STREAK
    const parsed = JSON.parse(raw)
    if (
      typeof parsed.count !== 'number' || parsed.count < 0 || parsed.count > 10000 ||
      (parsed.lastPlayedDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(parsed.lastPlayedDate))
    ) {
      localStorage.removeItem('kitbitz-streak')
      return DEFAULT_STREAK
    }
    return parsed
  } catch {
    return DEFAULT_STREAK
  }
}
```

---

## UTC Date Utilities

```typescript
export function getUTCDateString(date = new Date()): string {
  return date.toISOString().split('T')[0]  // 'YYYY-MM-DD'
}
export function getUTCYesterdayString(): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().split('T')[0]
}
```

Never use `toLocaleDateString()` for streak logic.

---

## Storage Decision Table

| Data | Store | Key | Cleared when |
|------|-------|-----|--------------|
| SVG markup | sessionStorage | `svg:{kitbitzId}` | Tab closes |
| Streak + completion | localStorage | `kitbitz-streak` | Corruption only |
| In-progress puzzle | **NOT STORED** | — | Page refresh resets (by design) |

---

## v2 Database (If Needed)

Vercel KV (Redis-compatible, edge-friendly) for leaderboard or server-side streaks.
Do not add Prisma or PostgreSQL — the data model doesn't warrant it.