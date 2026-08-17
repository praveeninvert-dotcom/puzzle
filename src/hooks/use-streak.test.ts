import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useStreak } from './use-streak'

describe('useStreak', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.setSystemTime(new Date('2026-08-16T09:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('initializes with correct streak values from localStorage', () => {
    localStorage.setItem('kitbitz-streak', JSON.stringify({ count: 3, lastPlayedDate: '2026-08-15', todayComplete: false }))
    const { result } = renderHook(() => useStreak())
    expect(result.current.streak).toBe(3)
    expect(result.current.lastPlayedDate).toBe('2026-08-15')
    expect(result.current.todayComplete).toBe(false)
  })

  it('recordCompletion updates streak count', () => {
    localStorage.setItem('kitbitz-streak', JSON.stringify({ count: 3, lastPlayedDate: '2026-08-15', todayComplete: false }))
    const { result } = renderHook(() => useStreak())

    act(() => result.current.recordCompletion())

    expect(result.current.streak).toBe(4)
    expect(result.current.todayComplete).toBe(true)
  })

  it('recordCompletion is idempotent on same UTC day (count does not increment twice)', () => {
    const { result } = renderHook(() => useStreak())

    act(() => result.current.recordCompletion())
    act(() => result.current.recordCompletion())

    expect(result.current.streak).toBe(1)
    expect(result.current.todayComplete).toBe(true)
  })

  it('works correctly when localStorage is unavailable (no crash, returns 0)', () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: storage unavailable')
    })
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError: storage unavailable')
    })

    const { result } = renderHook(() => useStreak())
    expect(result.current.streak).toBe(0)

    expect(() => act(() => result.current.recordCompletion())).not.toThrow()
    expect(result.current.streak).toBe(0)
  })
})
