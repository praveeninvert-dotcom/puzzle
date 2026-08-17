'use client'

import { useCallback, useMemo, useReducer } from 'react'
import type { Level, Position, PuzzleState } from '@/types/puzzle'

/** Canvas is a fixed 2:1 (width:height) aspect ratio — see ARCHITECTURE-STANDARDS.md. */
const CANVAS_HEIGHT_TO_WIDTH_RATIO = 0.5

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
      const withinSnapRadius = distanceToTarget(dropPoint, targetCenter) <= piece.snapRadius

      if (withinSnapRadius) {
        return lockPiece(state, level, action.pieceId, targetCenter)
      }

      return {
        ...state,
        pieces: { ...state.pieces, [action.pieceId]: 'placed' },
        positions: { ...state.positions, [action.pieceId]: dropPoint },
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

  const startDrag = useCallback((pieceId: string) => dispatch({ type: 'START_DRAG', pieceId }), [])
  const dropPiece = useCallback(
    (pieceId: string, x: number, y: number) => dispatch({ type: 'DROP_PIECE', pieceId, x, y }),
    [],
  )
  const keyboardPlace = useCallback((pieceId: string) => dispatch({ type: 'KEYBOARD_PLACE', pieceId }), [])
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

  return useMemo(
    () => ({ state, startDrag, dropPiece, keyboardPlace, reset }),
    [state, startDrag, dropPiece, keyboardPlace, reset],
  )
}
