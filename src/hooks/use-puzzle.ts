'use client'

import { useCallback, useMemo, useReducer, useState } from 'react'
import type { Level, Position, PuzzleState } from '@/types/puzzle'

/** Canvas is a fixed 2:1 (width:height) aspect ratio — see ARCHITECTURE-STANDARDS.md. */
const CANVAS_HEIGHT_TO_WIDTH_RATIO = 0.5

/**
 * A piece just missed its target on drop, keyed with a monotonically
 * increasing token so the UI (silhouette shake, tray return-bounce) can
 * re-trigger its CSS animation even when the same piece misses twice in a row.
 */
export interface WrongDropEvent {
  pieceId: string
  token: number
}

type PuzzleAction =
  | { type: 'START_DRAG'; pieceId: string }
  | { type: 'DROP_PIECE'; pieceId: string; x: number; y: number }
  | { type: 'KEYBOARD_PLACE'; pieceId: string }
  | { type: 'RESET' }

function buildInitialState(level: Level): PuzzleState {
  const pieces: PuzzleState['pieces'] = {}
  const positions: PuzzleState['positions'] = {}
  level.pieces.forEach((piece) => {
    pieces[piece.id] = 'tray'
    positions[piece.id] = { x: 0, y: 0 }
  })
  return { pieces, positions, lockedCount: 0, complete: false }
}

/** Distance between a drop point and a piece's target center, in percentage-of-canvas-width units. */
function distanceToTarget(point: Position, target: Position): number {
  const dx = point.x - target.x
  const dy = (point.y - target.y) * CANVAS_HEIGHT_TO_WIDTH_RATIO
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Live snap-radius check used while a piece is being dragged (not just on
 * drop) to drive the silhouette's hover state. Exported so PuzzleCanvas can
 * reuse the exact same distance math as the drop reducer below.
 */
export function isWithinSnapRadius(point: Position, target: Position, snapRadius: number): boolean {
  return distanceToTarget(point, target) <= snapRadius
}

function lockPiece(state: PuzzleState, level: Level, pieceId: string, position: Position): PuzzleState {
  const pieces = { ...state.pieces, [pieceId]: 'locked' as const }
  const positions = { ...state.positions, [pieceId]: position }
  const lockedCount = state.lockedCount + 1
  return {
    pieces,
    positions,
    lockedCount,
    complete: lockedCount === level.pieces.length,
  }
}

function reducer(state: PuzzleState, action: PuzzleAction, level: Level): PuzzleState {
  switch (action.type) {
    case 'START_DRAG': {
      if (state.pieces[action.pieceId] === 'locked') return state
      return { ...state, pieces: { ...state.pieces, [action.pieceId]: 'dragging' } }
    }
    case 'DROP_PIECE': {
      if (state.pieces[action.pieceId] === 'locked') return state
      const piece = level.pieces.find((p) => p.id === action.pieceId)
      if (!piece) return state

      const dropPoint = { x: action.x, y: action.y }
      const targetCenter = { x: piece.target.x, y: piece.target.y }
      const withinSnapRadius = isWithinSnapRadius(dropPoint, targetCenter, piece.snapRadius)

      if (withinSnapRadius) {
        return lockPiece(state, level, action.pieceId, targetCenter)
      }

      // Silhouette Scene mechanic: a missed drop bounces the piece back to
      // the tray (anim-piece-return) rather than leaving it stranded on the
      // canvas — see WrongDropEvent below for the paired UI signal.
      return {
        ...state,
        pieces: { ...state.pieces, [action.pieceId]: 'tray' },
        positions: { ...state.positions, [action.pieceId]: { x: 0, y: 0 } },
      }
    }
    case 'KEYBOARD_PLACE': {
      if (state.pieces[action.pieceId] === 'locked') return state
      const piece = level.pieces.find((p) => p.id === action.pieceId)
      if (!piece) return state
      return lockPiece(state, level, action.pieceId, { x: piece.target.x, y: piece.target.y })
    }
    case 'RESET':
      return buildInitialState(level)
    default:
      return state
  }
}

interface UsePuzzleResult {
  state: PuzzleState
  wrongDrop: WrongDropEvent | null
  startDrag: (pieceId: string) => void
  dropPiece: (pieceId: string, x: number, y: number) => void
  keyboardPlace: (pieceId: string) => void
  reset: () => void
}

export function usePuzzle(level: Level): UsePuzzleResult {
  const [state, dispatch] = useReducer(
    (s: PuzzleState, action: PuzzleAction) => reducer(s, action, level),
    level,
    buildInitialState,
  )
  const [wrongDrop, setWrongDrop] = useState<WrongDropEvent | null>(null)

  const startDrag = useCallback((pieceId: string) => dispatch({ type: 'START_DRAG', pieceId }), [])
  const dropPiece = useCallback(
    (pieceId: string, x: number, y: number) => {
      const piece = level.pieces.find((p) => p.id === pieceId)
      if (piece && state.pieces[pieceId] !== 'locked') {
        const hit = isWithinSnapRadius({ x, y }, { x: piece.target.x, y: piece.target.y }, piece.snapRadius)
        if (!hit) {
          setWrongDrop((prev) => ({ pieceId, token: (prev?.pieceId === pieceId ? prev.token : 0) + 1 }))
        }
      }
      dispatch({ type: 'DROP_PIECE', pieceId, x, y })
    },
    [level, state.pieces],
  )
  const keyboardPlace = useCallback((pieceId: string) => dispatch({ type: 'KEYBOARD_PLACE', pieceId }), [])
  const reset = useCallback(() => {
    setWrongDrop(null)
    dispatch({ type: 'RESET' })
  }, [])

  return useMemo(
    () => ({ state, wrongDrop, startDrag, dropPiece, keyboardPlace, reset }),
    [state, wrongDrop, startDrag, dropPiece, keyboardPlace, reset],
  )
}
