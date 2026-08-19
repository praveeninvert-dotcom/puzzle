import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePuzzle } from './use-puzzle'
import { buildMockLevel } from '@/test/helpers'

describe('usePuzzle', () => {
  it('initializes all pieces as tray state', () => {
    const { result } = renderHook(() => usePuzzle(buildMockLevel()))
    Object.values(result.current.state.pieces).forEach((s) => expect(s).toBe('tray'))
    expect(result.current.state.lockedCount).toBe(0)
    expect(result.current.state.complete).toBe(false)
  })

  it('locks piece when dropped within snapRadius', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.dropPiece(piece.id, piece.target.x, piece.target.y))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
    expect(result.current.state.lockedCount).toBe(1)
  })

  it('bounces piece back to tray when dropped outside snapRadius', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.dropPiece(piece.id, 0, 0))
    expect(result.current.state.pieces[piece.id]).toBe('tray')
    expect(result.current.state.lockedCount).toBe(0)
  })

  it('emits a wrongDrop event when a drop misses the target', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    expect(result.current.wrongDrop).toBeNull()
    act(() => result.current.dropPiece(piece.id, 0, 0))
    expect(result.current.wrongDrop).toEqual({ pieceId: piece.id, token: 1 })
  })

  it('increments the wrongDrop token on repeated misses of the same piece', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.dropPiece(piece.id, 0, 0))
    act(() => result.current.dropPiece(piece.id, 0, 0))
    expect(result.current.wrongDrop).toEqual({ pieceId: piece.id, token: 2 })
  })

  it('does not emit a wrongDrop event when the drop hits the target', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.dropPiece(piece.id, piece.target.x, piece.target.y))
    expect(result.current.wrongDrop).toBeNull()
  })

  it('marks complete when all pieces locked', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    act(() => {
      level.pieces.forEach((p) => result.current.dropPiece(p.id, p.target.x, p.target.y))
    })
    expect(result.current.state.complete).toBe(true)
    expect(result.current.state.lockedCount).toBe(level.pieces.length)
  })

  it('does not allow locked piece to be dragged', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.dropPiece(piece.id, piece.target.x, piece.target.y))
    act(() => result.current.startDrag(piece.id))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
  })

  it('does not allow a locked piece to be dropped again', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.dropPiece(piece.id, piece.target.x, piece.target.y))
    act(() => result.current.dropPiece(piece.id, 0, 0))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
    expect(result.current.state.lockedCount).toBe(1)
  })

  it('keyboardPlace snaps directly to target and locks', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    const piece = level.pieces[0]!
    act(() => result.current.keyboardPlace(piece.id))
    expect(result.current.state.pieces[piece.id]).toBe('locked')
    expect(result.current.state.positions[piece.id]).toEqual({ x: piece.target.x, y: piece.target.y })
  })

  it('reset returns all pieces to tray and clears completion', () => {
    const level = buildMockLevel()
    const { result } = renderHook(() => usePuzzle(level))
    act(() => {
      level.pieces.forEach((p) => result.current.dropPiece(p.id, p.target.x, p.target.y))
    })
    expect(result.current.state.complete).toBe(true)
    act(() => result.current.reset())
    expect(result.current.state.complete).toBe(false)
    expect(result.current.state.lockedCount).toBe(0)
    Object.values(result.current.state.pieces).forEach((s) => expect(s).toBe('tray'))
  })
})
