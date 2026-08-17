import { describe, it, expect, vi, afterEach } from 'vitest'
import { getTodaysLevel, computeLevelIndex, LEVELS, LEVELS_EPOCH } from './levels'

const ENTRANCE_CLASSES = ['anim-bounce-in', 'anim-settle', 'anim-drop-in', 'anim-slide-up', 'anim-spin-in']
const AMBIENT_CLASSES = ['anim-sway', 'anim-breathe', 'anim-pulse-soft', 'anim-none']

describe('getTodaysLevel', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns same level for same UTC date regardless of local timezone', () => {
    vi.setSystemTime(new Date('2026-08-16T23:59:59+05:30'))
    const levelA = getTodaysLevel()
    vi.setSystemTime(new Date('2026-08-16T00:00:01-08:00'))
    const levelB = getTodaysLevel()
    expect(levelA.id).toBe(levelB.id)
  })

  it('loops back after all levels exhausted', () => {
    vi.setSystemTime(new Date('2030-01-01T00:00:00Z'))
    expect(() => getTodaysLevel()).not.toThrow()
    expect(LEVELS).toContain(getTodaysLevel())
  })

  it('returns the level at the index computeLevelIndex predicts for a pinned date', () => {
    // Pinned so this is deterministic — with 14 levels now spanning 5 kits,
    // calling getTodaysLevel() without pinning system time (as an earlier
    // version of this test did) makes any assertion about the returned
    // level's kit/id flaky, since it depends on which real-world day the
    // test happens to run. Always pin before calling getTodaysLevel or
    // computeLevelIndex-dependent assertions — see TESTING-STANDARDS.md.
    const pinned = new Date('2026-08-17T00:00:00Z')
    vi.setSystemTime(pinned)
    const level = getTodaysLevel()
    const expectedIndex = computeLevelIndex(pinned, LEVELS.length)
    expect(level).toBe(LEVELS[expectedIndex])
  })

  it('every piece on the pinned day has a valid percentage target and snapRadius', () => {
    vi.setSystemTime(new Date('2026-08-17T00:00:00Z'))
    const level = getTodaysLevel()
    expect(level.pieces.length).toBeGreaterThanOrEqual(5)
    level.pieces.forEach((piece) => {
      expect(piece.target.x).toBeGreaterThanOrEqual(0)
      expect(piece.target.x).toBeLessThanOrEqual(100)
      expect(piece.target.y).toBeGreaterThanOrEqual(0)
      expect(piece.target.y).toBeLessThanOrEqual(100)
      expect(piece.target.w).toBeGreaterThan(0)
      expect(piece.target.h).toBeGreaterThan(0)
      expect(piece.snapRadius).toBeGreaterThanOrEqual(3)
      expect(piece.snapRadius).toBeLessThanOrEqual(8)
    })
  })
})

describe('computeLevelIndex', () => {
  it('returns different index for the next UTC day', () => {
    const today = computeLevelIndex(new Date('2026-08-16T00:00:00Z'), 3)
    const tomorrow = computeLevelIndex(new Date('2026-08-17T00:00:00Z'), 3)
    expect(tomorrow).not.toBe(today)
  })

  it('wraps around after the level count is exhausted', () => {
    const epochDay = computeLevelIndex(new Date(LEVELS_EPOCH), 4)
    const fourDaysLater = computeLevelIndex(new Date(new Date(LEVELS_EPOCH).getTime() + 4 * 86_400_000), 4)
    expect(fourDaysLater).toBe(epochDay)
  })

  it('never throws and always stays in range for far-future dates', () => {
    const index = computeLevelIndex(new Date('2099-01-01T00:00:00Z'), 14)
    expect(index).toBeGreaterThanOrEqual(0)
    expect(index).toBeLessThan(14)
  })
})

describe('LEVELS array integrity', () => {
  it('contains exactly 14 levels', () => {
    expect(LEVELS.length).toBe(14)
  })

  it('all level IDs are unique', () => {
    const ids = LEVELS.map((l) => l.id)
    expect(new Set(ids).size).toBe(LEVELS.length)
  })

  it('every piece has a non-empty kitbitzId in the real catalog format', () => {
    LEVELS.forEach((level) => {
      level.pieces.forEach((piece) => {
        expect(typeof piece.kitbitzId).toBe('string')
        expect(piece.kitbitzId.length).toBeGreaterThan(0)
        expect(piece.kitbitzId).toContain(':')
      })
    })
  })

  it('every level has 5-7 pieces with percentage-only targets (never fixed pixels)', () => {
    LEVELS.forEach((level) => {
      expect(level.pieces.length).toBeGreaterThanOrEqual(5)
      expect(level.pieces.length).toBeLessThanOrEqual(7)
      level.pieces.forEach((piece) => {
        expect(piece.target.x).toBeGreaterThanOrEqual(0)
        expect(piece.target.x).toBeLessThanOrEqual(100)
        expect(piece.target.y).toBeGreaterThanOrEqual(0)
        expect(piece.target.y).toBeLessThanOrEqual(100)
        expect(piece.target.w).toBeLessThanOrEqual(100)
        expect(piece.target.h).toBeLessThanOrEqual(100)
      })
    })
  })

  it('every piece has a valid entrance and ambient animation class assigned', () => {
    LEVELS.forEach((level) => {
      level.pieces.forEach((piece) => {
        expect(ENTRANCE_CLASSES).toContain(piece.animation.entrance)
        expect(AMBIENT_CLASSES).toContain(piece.animation.ambient)
      })
    })
  })

  it('spans the required Phase 2 kit distribution', () => {
    const kitCounts = LEVELS.reduce<Record<string, number>>((acc, level) => {
      acc[level.kit] = (acc[level.kit] ?? 0) + 1
      return acc
    }, {})
    expect(kitCounts['interior-kit']).toBe(5)
    expect(kitCounts['city-kit']).toBe(3)
    expect(kitCounts['halloween-kit']).toBe(3)
    expect(kitCounts['space-kit']).toBe(2)
    expect(Object.keys(kitCounts).length).toBeGreaterThanOrEqual(5)
  })
})
