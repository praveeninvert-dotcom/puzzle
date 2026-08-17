import { describe, it, expect, vi, afterEach } from 'vitest'
import { getTodaysLevel, computeLevelIndex, LEVELS, LEVELS_EPOCH } from './levels'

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

  it('level-01 is fully configured with real Kitbitz asset IDs', () => {
    const level = getTodaysLevel()
    expect(level.pieces.length).toBeGreaterThanOrEqual(5)
    level.pieces.forEach((piece) => {
      expect(piece.kitbitzId).toMatch(/^interior-kit:/)
      expect(piece.target.x).toBeGreaterThanOrEqual(0)
      expect(piece.target.x).toBeLessThanOrEqual(100)
      expect(piece.target.y).toBeGreaterThanOrEqual(0)
      expect(piece.target.y).toBeLessThanOrEqual(100)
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
