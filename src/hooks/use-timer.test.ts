import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTimer } from './use-timer'

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not start until startTimer called', () => {
    const { result } = renderHook(() => useTimer())
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.elapsed).toBe(0)
    expect(result.current.isRunning).toBe(false)
  })

  it('tracks elapsed correctly once started', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    expect(result.current.isRunning).toBe(true)
    act(() => vi.advanceTimersByTime(2000))
    expect(result.current.elapsed).toBeCloseTo(2000, -2)
  })

  it('formats 75s as "1:15"', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(75000))
    expect(result.current.formattedTime).toBe('1:15')
  })

  it('formats 65s as "1:05" — pads seconds under 10', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(65000))
    expect(result.current.formattedTime).toBe('1:05')
  })

  it('formats 59s as "0:59" — no leading zero on minutes', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(59000))
    expect(result.current.formattedTime).toBe('0:59')
  })

  it('stops tracking after stopTimer', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(2000))
    act(() => result.current.stopTimer())
    const elapsedAtStop = result.current.elapsed
    expect(result.current.isRunning).toBe(false)
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.elapsed).toBe(elapsedAtStop)
  })

  it('does not drift on reset — elapsed returns to 0 and a fresh start begins from zero', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(3000))
    act(() => result.current.reset())
    expect(result.current.elapsed).toBe(0)
    expect(result.current.isRunning).toBe(false)

    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.elapsed).toBeCloseTo(1000, -2)
  })

  it('startTimer called twice does not double-start the interval', () => {
    const { result } = renderHook(() => useTimer())
    act(() => result.current.startTimer())
    act(() => result.current.startTimer())
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.elapsed).toBeCloseTo(1000, -2)
  })
})
