import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAssembly } from './use-assembly'
import type { AssemblyEntry } from '@/types/memory-puzzle'

function buildSequence(): AssemblyEntry[] {
  return [
    { pieceId: 'bg', enterFrom: 'left', enterDelay: 0, enterDuration: 500, ambientClass: 'anim-none' },
    { pieceId: 'mid', enterFrom: 'right', enterDelay: 300, enterDuration: 500, ambientClass: 'anim-none' },
    { pieceId: 'fg', enterFrom: 'bottom', enterDelay: 600, enterDuration: 500, ambientClass: 'anim-sway' },
  ]
}

describe('useAssembly', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('visiblePieceIds is empty before start and grows during assembly', () => {
    const { result } = renderHook(() => useAssembly(buildSequence(), vi.fn(), vi.fn()))
    expect(result.current.state.visiblePieceIds.size).toBe(0)

    act(() => result.current.startAssembly())
    act(() => vi.advanceTimersByTime(0))
    expect(result.current.state.visiblePieceIds.has('bg')).toBe(true)
    expect(result.current.state.visiblePieceIds.has('mid')).toBe(false)

    act(() => vi.advanceTimersByTime(300))
    expect(result.current.state.visiblePieceIds.has('mid')).toBe(true)

    act(() => vi.advanceTimersByTime(300))
    expect(result.current.state.visiblePieceIds.has('fg')).toBe(true)
  })

  it('calls onWatchingStart 4s after the assembly sequence completes', () => {
    const onWatchingStart = vi.fn()
    const { result } = renderHook(() => useAssembly(buildSequence(), onWatchingStart, vi.fn()))

    act(() => result.current.startAssembly())
    // last piece (fg) settles at enterDelay(600) + enterDuration(500) = 1100ms
    act(() => vi.advanceTimersByTime(1100))
    expect(onWatchingStart).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(3999))
    expect(onWatchingStart).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))
    expect(onWatchingStart).toHaveBeenCalledTimes(1)
  })

  it('sets phase to watching with ambientActive once assembly settles', () => {
    const { result } = renderHook(() => useAssembly(buildSequence(), vi.fn(), vi.fn()))
    act(() => result.current.startAssembly())
    act(() => vi.advanceTimersByTime(1100))

    expect(result.current.state.phase).toBe('watching')
    expect(result.current.state.ambientActive).toBe(true)
  })

  it('scatters pieces in reverse order of assembly', () => {
    const { result } = renderHook(() => useAssembly(buildSequence(), vi.fn(), vi.fn()))
    act(() => result.current.startScatter())
    act(() => vi.advanceTimersByTime(0))

    expect(result.current.state.scatteredPieceIds.has('fg')).toBe(true)
    expect(result.current.state.scatteredPieceIds.has('mid')).toBe(false)
    expect(result.current.state.scatteredPieceIds.has('bg')).toBe(false)

    act(() => vi.advanceTimersByTime(80))
    expect(result.current.state.scatteredPieceIds.has('mid')).toBe(true)
    expect(result.current.state.scatteredPieceIds.has('bg')).toBe(false)

    act(() => vi.advanceTimersByTime(80))
    expect(result.current.state.scatteredPieceIds.has('bg')).toBe(true)
  })

  it('scatteredPieceIds is empty before scatter and full once scatter finishes', () => {
    const { result } = renderHook(() => useAssembly(buildSequence(), vi.fn(), vi.fn()))
    expect(result.current.state.scatteredPieceIds.size).toBe(0)

    act(() => result.current.startScatter())
    act(() => vi.advanceTimersByTime(1000))

    expect(result.current.state.scatteredPieceIds.size).toBe(3)
  })

  it('calls onScatterComplete after all pieces have scattered', () => {
    const onScatterComplete = vi.fn()
    const { result } = renderHook(() => useAssembly(buildSequence(), vi.fn(), onScatterComplete))

    act(() => result.current.startScatter())
    // 2 stagger steps of 80ms + the final piece's 400ms scatter animation = 560ms
    act(() => vi.advanceTimersByTime(559))
    expect(onScatterComplete).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))
    expect(onScatterComplete).toHaveBeenCalledTimes(1)
  })

  it('clears all timers on unmount so no callback fires late', () => {
    const onWatchingStart = vi.fn()
    const { result, unmount } = renderHook(() => useAssembly(buildSequence(), onWatchingStart, vi.fn()))

    act(() => result.current.startAssembly())
    unmount()

    act(() => vi.advanceTimersByTime(10000))
    expect(onWatchingStart).not.toHaveBeenCalled()
  })
})
