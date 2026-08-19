import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePuzzle } from './use-puzzle'
import { buildMockLevel } from '@/test/helpers'
import type { Level } from '@/types/puzzle'

let kitbitzState: { isLoading: boolean; error: string | null; retry: ReturnType<typeof vi.fn> }
let streakState: {
  streak: number
  todayComplete: boolean
  lastPlayedDate: string | null
  recordCompletion: ReturnType<typeof vi.fn>
}

// vi.mock calls are hoisted above these imports by vitest's transform.
vi.mock('./use-kitbitz', () => ({
  useKitbitz: () => kitbitzState,
}))
vi.mock('./use-streak', () => ({
  useStreak: () => streakState,
}))

/**
 * Drives a mounted usePuzzle hook from 'loading' all the way to 'placing'.
 *
 * Staged in two advances rather than one big jump: a timer callback that
 * dispatches a React state update doesn't get its downstream effects (and
 * any *new* timers those effects schedule) flushed until the current act()
 * callback returns — so a single vi.advanceTimersByTime(N) call schedules
 * those follow-on timers against the fake clock's value at N, not at the
 * moment they conceptually fire. Ending the first stage exactly at the
 * watching→scattering handoff (4800ms: 800ms settle + 4000ms watching hold)
 * lets that flush happen with the clock where it should be.
 */
function setup(level: Level) {
  const rendered = renderHook(() => usePuzzle(level))
  kitbitzState.isLoading = false
  act(() => rendered.rerender())
  act(() => vi.advanceTimersByTime(4800))
  act(() => vi.advanceTimersByTime(1000))
  return rendered
}

describe('usePuzzle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    kitbitzState = { isLoading: true, error: null, retry: vi.fn() }
    streakState = { streak: 0, todayComplete: false, lastPlayedDate: null, recordCompletion: vi.fn() }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts in the loading phase with an empty tray', () => {
    const { result } = renderHook(() => usePuzzle(buildMockLevel()))
    expect(result.current.phase).toBe('loading')
    expect(result.current.trayPieceIds).toEqual([])
  })

  it('transitions to assembling once assets finish loading', () => {
    const level = buildMockLevel()
    const { result, rerender } = renderHook(() => usePuzzle(level))
    expect(result.current.phase).toBe('loading')

    kitbitzState.isLoading = false
    act(() => rerender())

    expect(result.current.phase).toBe('assembling')
  })

  it('reaches the placing phase with all pieces in the tray after assembly + scatter', () => {
    const level = buildMockLevel()
    const { result } = setup(level)
    expect(result.current.phase).toBe('placing')
    expect(result.current.trayPieceIds.sort()).toEqual(['chair', 'table'])
  })

  it('placePiece correct: marks isCorrect, removes from tray, adds to placedPieces', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]! // chair, target { x: 50, y: 50 }
    const { result } = setup(level)

    act(() => result.current.placePiece(piece.id, { x: piece.target.x, y: piece.target.y }))

    expect(result.current.trayPieceIds).not.toContain(piece.id)
    const placed = result.current.placedPieces.get(piece.id)
    expect(placed?.isCorrect).toBe(true)
  })

  it('placePiece wrong position: isCorrect false, stays placed, removed from tray', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]! // chair
    const { result } = setup(level)

    act(() => result.current.placePiece(piece.id, { x: 0, y: 0 }))

    expect(result.current.trayPieceIds).not.toContain(piece.id)
    const placed = result.current.placedPieces.get(piece.id)
    expect(placed).toBeDefined()
    expect(placed?.isCorrect).toBe(false)
  })

  it('placePiece re-drop: a misplaced piece on canvas can be dragged again to a new position', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]! // chair
    const { result } = setup(level)

    act(() => result.current.placePiece(piece.id, { x: 0, y: 0 }))
    expect(result.current.placedPieces.get(piece.id)?.isCorrect).toBe(false)

    act(() => result.current.placePiece(piece.id, { x: piece.target.x, y: piece.target.y }))

    expect(result.current.trayPieceIds).not.toContain(piece.id)
    expect(result.current.placedPieces.get(piece.id)?.isCorrect).toBe(true)
  })

  it('placePiece ignores further drops on an already-correct piece', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const { result } = setup(level)

    act(() => result.current.placePiece(piece.id, { x: piece.target.x, y: piece.target.y }))
    act(() => result.current.placePiece(piece.id, { x: 0, y: 0 }))

    expect(result.current.placedPieces.get(piece.id)?.isCorrect).toBe(true)
    expect(result.current.placedPieces.get(piece.id)?.position).toEqual({ x: piece.target.x, y: piece.target.y })
  })

  it('placePiece on an occupied target replaces the wrong occupant and returns it to the tray', () => {
    const level = buildMockLevel()
    const chair = level.pieces[0]! // target { x: 50, y: 50 }
    const table = level.pieces[1]!
    const { result } = setup(level)

    // Wrong piece (table) placed at chair's target — occupies that slot incorrectly.
    act(() => result.current.placePiece(table.id, { x: chair.target.x, y: chair.target.y }))
    expect(result.current.placedPieces.has(table.id)).toBe(true)

    // Correct piece (chair) placed at the same spot should evict table back to the tray.
    act(() => result.current.placePiece(chair.id, { x: chair.target.x, y: chair.target.y }))

    expect(result.current.placedPieces.has(table.id)).toBe(false)
    expect(result.current.placedPieces.get(chair.id)?.isCorrect).toBe(true)
    expect(result.current.trayPieceIds).toContain(table.id)
  })

  it('startDrag sets activePieceId for a tray piece and endDrag clears it', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const { result } = setup(level)

    act(() => result.current.startDrag(piece.id))
    expect(result.current.activePieceId).toBe(piece.id)

    act(() => result.current.endDrag())
    expect(result.current.activePieceId).toBeNull()
  })

  it('startDrag allows re-dragging a misplaced canvas piece but not a correctly locked one', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const { result } = setup(level)

    act(() => result.current.placePiece(piece.id, { x: 0, y: 0 }))
    act(() => result.current.startDrag(piece.id))
    expect(result.current.activePieceId).toBe(piece.id)
    act(() => result.current.endDrag())

    act(() => result.current.placePiece(piece.id, { x: piece.target.x, y: piece.target.y }))
    act(() => result.current.startDrag(piece.id))
    expect(result.current.activePieceId).toBeNull()
  })

  it('triggerWatchAgain clears placements, restores the tray, and disables further replays', () => {
    const level = buildMockLevel()
    const piece = level.pieces[0]!
    const { result } = setup(level)

    act(() => result.current.placePiece(piece.id, { x: piece.target.x, y: piece.target.y }))
    expect(result.current.placedPieces.size).toBe(1)

    act(() => result.current.triggerWatchAgain())

    expect(result.current.phase).toBe('assembling')
    expect(result.current.placedPieces.size).toBe(0)
    expect(result.current.trayPieceIds.sort()).toEqual(['chair', 'table'])
    expect(result.current.canWatchAgain).toBe(false)
    expect(result.current.watchAgainCount).toBe(1)
  })

  it('does not allow a second watch-again', () => {
    const level = buildMockLevel()
    const { result } = setup(level)

    act(() => result.current.triggerWatchAgain())
    expect(result.current.watchAgainCount).toBe(1)

    act(() => result.current.triggerWatchAgain())
    expect(result.current.watchAgainCount).toBe(1)
  })

  it('auto-scores once all pieces are placed, then completes', () => {
    const level = buildMockLevel()
    const [chair, table] = level.pieces
    const { result } = setup(level)

    act(() => result.current.placePiece(chair!.id, { x: chair!.target.x, y: chair!.target.y }))
    act(() => result.current.placePiece(table!.id, { x: table!.target.x, y: table!.target.y }))
    expect(result.current.trayPieceIds).toEqual([])

    act(() => vi.advanceTimersByTime(800))
    expect(result.current.phase).toBe('scoring')
    expect(result.current.levelScore).not.toBeNull()
    expect(result.current.levelScore?.totalScore).toBe(100)
    expect(result.current.levelScore?.stars).toBe(3)

    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.phase).toBe('complete')
    expect(streakState.recordCompletion).toHaveBeenCalledTimes(1)
  })

  it('starts as already-played when todayComplete is true', () => {
    kitbitzState.isLoading = false
    streakState.todayComplete = true
    const { result } = renderHook(() => usePuzzle(buildMockLevel()))
    expect(result.current.phase).toBe('already-played')
  })

  it('goes to the error phase on asset failure, and retry resets to loading', () => {
    kitbitzState.isLoading = false
    kitbitzState.error = 'network down'
    const { result } = renderHook(() => usePuzzle(buildMockLevel()))

    expect(result.current.phase).toBe('error')
    expect(result.current.error).toBe('network down')

    act(() => result.current.retry())

    expect(result.current.phase).toBe('loading')
    expect(kitbitzState.retry).toHaveBeenCalledTimes(1)
  })
})
