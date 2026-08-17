import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getStreak, setStreak, getUTCDateString, getUTCYesterdayString } from './streak'

const STREAK_KEY = 'kitbitz-streak'

describe('streak', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('initializes to DEFAULT_STREAK with no history', () => {
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })
  })

  it('increments on consecutive UTC days', () => {
    vi.setSystemTime(new Date('2026-08-15T12:00:00Z'))
    setStreak()
    vi.setSystemTime(new Date('2026-08-16T12:00:00Z'))
    setStreak()
    expect(getStreak().count).toBe(2)
    expect(getStreak().lastPlayedDate).toBe('2026-08-16')
  })

  it('resets to 1 if a day is skipped (gap of 2+ days)', () => {
    vi.setSystemTime(new Date('2026-08-14T12:00:00Z'))
    setStreak()
    vi.setSystemTime(new Date('2026-08-16T12:00:00Z'))
    setStreak()
    expect(getStreak().count).toBe(1)
    expect(getStreak().lastPlayedDate).toBe('2026-08-16')
  })

  it('does not double-increment on same-day second call', () => {
    vi.setSystemTime(new Date('2026-08-16T09:00:00Z'))
    setStreak()
    vi.setSystemTime(new Date('2026-08-16T20:00:00Z'))
    setStreak()
    expect(getStreak().count).toBe(1)
  })

  it('marks todayComplete true after first call', () => {
    vi.setSystemTime(new Date('2026-08-16T09:00:00Z'))
    setStreak()
    expect(getStreak().todayComplete).toBe(true)
  })

  it('todayComplete stays true on same-day second call', () => {
    vi.setSystemTime(new Date('2026-08-16T09:00:00Z'))
    setStreak()
    setStreak()
    expect(getStreak().todayComplete).toBe(true)
  })

  it('handles corrupt JSON gracefully (no throw)', () => {
    localStorage.setItem(STREAK_KEY, '{not valid json')
    expect(() => getStreak()).not.toThrow()
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })
  })

  it('handles invalid shape gracefully (no throw, returns DEFAULT_STREAK)', () => {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: 'five', lastPlayedDate: null, todayComplete: false }))
    expect(() => getStreak()).not.toThrow()
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })
    expect(localStorage.getItem(STREAK_KEY)).toBeNull()
  })

  it('handles a malformed lastPlayedDate shape gracefully', () => {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: 1, lastPlayedDate: '08/16/2026', todayComplete: true }))
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })
  })

  it('handles localStorage unavailable gracefully (no throw)', () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: storage unavailable')
    })
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError: storage unavailable')
    })

    expect(() => getStreak()).not.toThrow()
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })
    expect(() => setStreak()).not.toThrow()
  })

  it('count never exceeds 10000 sanity cap validation', () => {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: 10001, lastPlayedDate: '2026-08-16', todayComplete: true }))
    expect(getStreak()).toEqual({ count: 0, lastPlayedDate: null, todayComplete: false })

    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: 10000, lastPlayedDate: '2026-08-16', todayComplete: true }))
    expect(getStreak()).toEqual({ count: 10000, lastPlayedDate: '2026-08-16', todayComplete: true })
  })

  it('getUTCDateString never uses local-time formatting', () => {
    const date = new Date('2026-08-16T23:30:00-08:00')
    expect(getUTCDateString(date)).toBe('2026-08-17')
  })

  it('getUTCYesterdayString returns the day before the pinned UTC date', () => {
    vi.setSystemTime(new Date('2026-08-16T12:00:00Z'))
    expect(getUTCYesterdayString()).toBe('2026-08-15')
  })
})
