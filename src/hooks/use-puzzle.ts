'use client'

import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { useKitbitz } from './use-kitbitz'
import { useStreak } from './use-streak'
import { useAssembly, type AssemblyState } from './use-assembly'
import { buildAssemblySequence, distancePct, scoreLevel, scorePlacement } from '@/lib/scoring'
import type { Level, Position } from '@/types/puzzle'
import type { AssemblyEntry, LevelScore, PiecePlacement, PuzzlePhase } from '@/types/memory-puzzle'

/** How long a piece's flash (correct/wrong) animation window lasts before it settles — see PLAN 6-03. */
const FLASH_DELAY_MS = 350
const SETTLE_DELAY_MS = 700
/** Pause after the last piece lands before auto-transitioning to scoring. */
const ALL_PLACED_DELAY_MS = 800
/** Pause on the scoring phase before flipping to complete, for the score reveal animation. */
const SCORING_HOLD_MS = 1000
const WATCH_AGAIN_PENALTY_SECONDS = 30

type AnimationState = 'placing' | 'correct' | 'wrong' | 'settled'

export interface PlacedPieceView {
  pieceId: string
  kitbitzId: string
  position: Position
  isCorrect: boolean
  animationState: AnimationState
}

interface InternalPlacement extends PiecePlacement {
  animationState: AnimationState
}

interface InternalState {
  phase: PuzzlePhase
  error: string | null
  selectedPieceId: string | null
  placedPieces: Map<string, InternalPlacement>
  trayPieceIds: string[]
  canWatchAgain: boolean
  watchAgainCount: number
  watchAgainPenaltySeconds: number
  levelScore: LevelScore | null
}

type Action =
  | { type: 'ASSETS_READY'; todayComplete: boolean }
  | { type: 'ASSET_ERROR'; error: string }
  | { type: 'RETRY' }
  | { type: 'ASSEMBLY_WATCHING' }
  | { type: 'BEGIN_SCATTER' }
  | { type: 'SCATTER_COMPLETE' }
  | { type: 'SELECT_PIECE'; pieceId: string }
  | { type: 'DESELECT_PIECE' }
  | { type: 'PLACE_PIECE'; pieceId: string; position: Position }
  | { type: 'PLACEMENT_TRANSITION'; pieceId: string; animationState: 'correct' | 'wrong' | 'settled' }
  | { type: 'RESELECT_PLACED'; pieceId: string }
  | { type: 'ENTER_SCORING'; timeSeconds: number; watchAgainUsed: boolean }
  | { type: 'COMPLETE' }
  | { type: 'WATCH_AGAIN' }

function buildInitialState(): InternalState {
  return {
    phase: 'loading',
    error: null,
    selectedPieceId: null,
    placedPieces: new Map(),
    // Empty until PLACEMENT begins — pieces don't exist in the tray during
    // assembling/watching/scattering, only once the player can act on them.
    trayPieceIds: [],
    canWatchAgain: true,
    watchAgainCount: 0,
    watchAgainPenaltySeconds: 0,
    levelScore: null,
  }
}

/** The target position nearest a clicked/placed point — the "slot" the player is aiming for. */
function findNearestTargetPiece(level: Level, position: Position): Level['pieces'][number] {
  return level.pieces.reduce((closest, candidate) =>
    distancePct(position, candidate.target) < distancePct(position, closest.target) ? candidate : closest,
  level.pieces[0]!)
}

function reducer(state: InternalState, action: Action, level: Level): InternalState {
  switch (action.type) {
    case 'ASSETS_READY': {
      // Guarded to 'loading' so a later, unrelated todayComplete flip (e.g.
      // this same session's own recordCompletion() call) can't yank the
      // player back to already-played mid-game or mid-completion-card.
      if (state.phase !== 'loading') return state
      return { ...state, phase: action.todayComplete ? 'already-played' : 'assembling' }
    }
    case 'ASSET_ERROR':
      return { ...state, phase: 'error', error: action.error }
    case 'RETRY':
      return { ...state, phase: 'loading', error: null }
    case 'ASSEMBLY_WATCHING':
      return state.phase === 'assembling' ? { ...state, phase: 'watching' } : state
    case 'BEGIN_SCATTER':
      return state.phase === 'watching' ? { ...state, phase: 'scattering' } : state
    case 'SCATTER_COMPLETE':
      return {
        ...state,
        phase: 'placing',
        placedPieces: new Map(),
        trayPieceIds: level.pieces.map((p) => p.id),
        selectedPieceId: null,
      }
    case 'SELECT_PIECE': {
      if (state.phase !== 'placing') return state
      if (!state.trayPieceIds.includes(action.pieceId)) return state
      return { ...state, selectedPieceId: action.pieceId }
    }
    case 'DESELECT_PIECE':
      return { ...state, selectedPieceId: null }
    case 'PLACE_PIECE': {
      if (state.phase !== 'placing') return state
      if (!state.trayPieceIds.includes(action.pieceId)) return state
      const piece = level.pieces.find((p) => p.id === action.pieceId)
      if (!piece) return state

      const targetPiece = findNearestTargetPiece(level, action.position)
      const existingEntry = Array.from(state.placedPieces.values()).find(
        (entry) => findNearestTargetPiece(level, entry.position).id === targetPiece.id,
      )

      // That slot's correct piece is already locked in — ignore the click.
      if (existingEntry?.isCorrect) return state

      const distance = distancePct(action.position, targetPiece.target)
      const isCorrectZone = distance <= targetPiece.snapRadius * 4
      const isCorrect = piece.id === targetPiece.id && distance <= targetPiece.snapRadius
      const isWrongPiece = isCorrectZone && piece.id !== targetPiece.id
      const score = scorePlacement(action.position, targetPiece.target, targetPiece.snapRadius, isWrongPiece)

      const placedPieces = new Map(state.placedPieces)
      let trayPieceIds = state.trayPieceIds.filter((id) => id !== action.pieceId)

      if (existingEntry) {
        placedPieces.delete(existingEntry.pieceId)
        trayPieceIds = [...trayPieceIds, existingEntry.pieceId]
      }

      placedPieces.set(action.pieceId, {
        pieceId: action.pieceId,
        kitbitzId: piece.kitbitzId,
        position: action.position,
        isCorrect,
        isCorrectZone,
        isWrongPiece,
        score,
        animationState: 'placing',
      })

      return { ...state, placedPieces, trayPieceIds, selectedPieceId: null }
    }
    case 'PLACEMENT_TRANSITION': {
      const entry = state.placedPieces.get(action.pieceId)
      // Piece was evicted/replaced before its animation timer fired — no-op.
      if (!entry) return state
      const placedPieces = new Map(state.placedPieces)
      placedPieces.set(action.pieceId, { ...entry, animationState: action.animationState })
      return { ...state, placedPieces }
    }
    case 'RESELECT_PLACED': {
      // Player picked a misplaced piece back up off the canvas — return it
      // to the tray, pre-selected, so the next canvas click retries it.
      if (state.phase !== 'placing') return state
      const entry = state.placedPieces.get(action.pieceId)
      if (!entry || entry.isCorrect) return state
      const placedPieces = new Map(state.placedPieces)
      placedPieces.delete(action.pieceId)
      return {
        ...state,
        placedPieces,
        trayPieceIds: [...state.trayPieceIds, action.pieceId],
        selectedPieceId: action.pieceId,
      }
    }
    case 'ENTER_SCORING': {
      if (state.phase !== 'placing') return state
      const placements: PiecePlacement[] = Array.from(state.placedPieces.values()).map(
        ({ pieceId, kitbitzId, position, isCorrect, isCorrectZone, isWrongPiece, score }) => ({
          pieceId,
          kitbitzId,
          position,
          isCorrect,
          isCorrectZone,
          isWrongPiece,
          score,
        }),
      )
      const base = scoreLevel(placements, level)
      return {
        ...state,
        phase: 'scoring',
        levelScore: { ...base, timeSeconds: action.timeSeconds, watchAgainUsed: action.watchAgainUsed },
      }
    }
    case 'COMPLETE':
      return state.phase === 'scoring' ? { ...state, phase: 'complete' } : state
    case 'WATCH_AGAIN': {
      if (!state.canWatchAgain || state.phase !== 'placing') return state
      return {
        ...state,
        phase: 'assembling',
        canWatchAgain: false,
        watchAgainCount: state.watchAgainCount + 1,
        watchAgainPenaltySeconds: state.watchAgainPenaltySeconds + WATCH_AGAIN_PENALTY_SECONDS,
        placedPieces: new Map(),
        trayPieceIds: level.pieces.map((p) => p.id),
        selectedPieceId: null,
      }
    }
    default:
      return state
  }
}

export interface UsePuzzleReturn {
  phase: PuzzlePhase
  level: Level | null
  assemblySequence: AssemblyEntry[]
  /** Live visible/settled/scattered piece ids from the internal useAssembly instance — PuzzleCanvas renders off this. */
  assemblyState: AssemblyState
  startAssembly: () => void
  startScatter: () => void
  selectedPieceId: string | null
  selectPiece: (pieceId: string) => void
  deselectPiece: () => void
  placePiece: (pieceId: string, position: Position) => void
  /** Picks a misplaced piece back up off the canvas, returning it to the tray, selected. */
  reselectPlacedPiece: (pieceId: string) => void
  placedPieces: Map<string, PlacedPieceView>
  trayPieceIds: string[]
  canWatchAgain: boolean
  watchAgainCount: number
  triggerWatchAgain: () => void
  levelScore: LevelScore | null
  error: string | null
  retry: () => void
  streak: number
}

export function usePuzzle(level: Level): UsePuzzleReturn {
  // svgs aren't part of UsePuzzleReturn — PuzzleShell calls useKitbitz(level)
  // itself for rendering; this instance only drives the loading/error signal.
  const { isLoading, error: assetError, retry: retryAssets } = useKitbitz(level)
  const { streak, todayComplete, recordCompletion } = useStreak()
  const [state, dispatch] = useReducer((s: InternalState, action: Action) => reducer(s, action, level), undefined, buildInitialState)

  const assemblySequence = useMemo(() => buildAssemblySequence(level.pieces), [level])
  const onWatchingStart = useCallback(() => dispatch({ type: 'ASSEMBLY_WATCHING' }), [])
  const onScatterComplete = useCallback(() => dispatch({ type: 'SCATTER_COMPLETE' }), [])
  const { state: assemblyState, startAssembly, startScatter } = useAssembly(assemblySequence, onWatchingStart, onScatterComplete)

  const placingStartedAtRef = useRef(0)
  const pendingTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())

  useEffect(() => {
    const timers = pendingTimersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  // Asset load -> already-played / assembling / error.
  useEffect(() => {
    if (isLoading) return
    if (assetError) {
      dispatch({ type: 'ASSET_ERROR', error: assetError })
      return
    }
    dispatch({ type: 'ASSETS_READY', todayComplete })
  }, [isLoading, assetError, todayComplete])

  // Phase-driven side effects — the reducer only ever describes state, these
  // effects are what actually call into the assembly hook / streak / timers.
  useEffect(() => {
    if (state.phase === 'assembling') startAssembly()
  }, [state.phase, startAssembly])

  useEffect(() => {
    if (state.phase === 'watching') dispatch({ type: 'BEGIN_SCATTER' })
  }, [state.phase])

  useEffect(() => {
    if (state.phase === 'scattering') startScatter()
  }, [state.phase, startScatter])

  useEffect(() => {
    if (state.phase === 'placing') placingStartedAtRef.current = Date.now()
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'placing' || state.trayPieceIds.length !== 0) return
    const timer = setTimeout(() => {
      const elapsedMs = Date.now() - placingStartedAtRef.current
      const timeSeconds = Math.round(elapsedMs / 1000) + state.watchAgainPenaltySeconds
      dispatch({ type: 'ENTER_SCORING', timeSeconds, watchAgainUsed: state.watchAgainCount > 0 })
    }, ALL_PLACED_DELAY_MS)
    return () => clearTimeout(timer)
  }, [state.phase, state.trayPieceIds.length, state.watchAgainPenaltySeconds, state.watchAgainCount])

  useEffect(() => {
    if (state.phase !== 'scoring') return
    const timer = setTimeout(() => {
      recordCompletion()
      dispatch({ type: 'COMPLETE' })
    }, SCORING_HOLD_MS)
    return () => clearTimeout(timer)
  }, [state.phase, recordCompletion])

  const selectPiece = useCallback((pieceId: string) => dispatch({ type: 'SELECT_PIECE', pieceId }), [])
  const deselectPiece = useCallback(() => dispatch({ type: 'DESELECT_PIECE' }), [])

  const placePiece = useCallback(
    (pieceId: string, position: Position) => {
      const piece = level.pieces.find((p) => p.id === pieceId)
      if (!piece) return
      const targetPiece = findNearestTargetPiece(level, position)
      const isCorrect = piece.id === targetPiece.id && distancePct(position, targetPiece.target) <= targetPiece.snapRadius

      dispatch({ type: 'PLACE_PIECE', pieceId, position })

      const flashTimer = setTimeout(() => {
        dispatch({ type: 'PLACEMENT_TRANSITION', pieceId, animationState: isCorrect ? 'correct' : 'wrong' })
      }, FLASH_DELAY_MS)
      const settleTimer = setTimeout(() => {
        dispatch({ type: 'PLACEMENT_TRANSITION', pieceId, animationState: 'settled' })
      }, SETTLE_DELAY_MS)
      pendingTimersRef.current.add(flashTimer)
      pendingTimersRef.current.add(settleTimer)
    },
    [level],
  )

  const reselectPlacedPiece = useCallback((pieceId: string) => dispatch({ type: 'RESELECT_PLACED', pieceId }), [])
  const triggerWatchAgain = useCallback(() => dispatch({ type: 'WATCH_AGAIN' }), [])
  const retry = useCallback(() => {
    dispatch({ type: 'RETRY' })
    retryAssets()
  }, [retryAssets])

  const placedPieces = useMemo(() => {
    const view = new Map<string, PlacedPieceView>()
    state.placedPieces.forEach((entry, pieceId) => {
      view.set(pieceId, {
        pieceId: entry.pieceId,
        kitbitzId: entry.kitbitzId,
        position: entry.position,
        isCorrect: entry.isCorrect,
        animationState: entry.animationState,
      })
    })
    return view
  }, [state.placedPieces])

  return {
    phase: state.phase,
    level,
    assemblySequence,
    assemblyState,
    startAssembly,
    startScatter,
    selectedPieceId: state.selectedPieceId,
    selectPiece,
    deselectPiece,
    placePiece,
    reselectPlacedPiece,
    placedPieces,
    trayPieceIds: state.trayPieceIds,
    canWatchAgain: state.canWatchAgain,
    watchAgainCount: state.watchAgainCount,
    triggerWatchAgain,
    levelScore: state.levelScore,
    error: state.error,
    retry,
    streak,
  }
}
