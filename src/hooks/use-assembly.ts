'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { AssemblyEntry } from '@/types/memory-puzzle'

/** How long the fully-assembled scene holds with ambient motion before onWatchingStart fires. */
const WATCHING_HOLD_MS = 4000
/** Stagger between each piece's scatter launch — must match anim-scatter's usage in puzzle-canvas.tsx. */
const SCATTER_STAGGER_MS = 80
/** Must match styles/animations.css's .anim-scatter duration. */
const SCATTER_ANIM_DURATION_MS = 400

export interface AssemblyState {
  /** Pieces currently on canvas (entering, settled, or mid-scatter-not-yet-gone) */
  visiblePieceIds: Set<string>
  /** Pieces that have finished entering */
  settledPieceIds: Set<string>
  /** True only while phase === 'watching' */
  ambientActive: boolean
  phase: 'idle' | 'entering' | 'watching' | 'scattering' | 'done'
  /** Pieces that have left the canvas via scatter */
  scatteredPieceIds: Set<string>
}

function buildInitialState(): AssemblyState {
  return {
    visiblePieceIds: new Set(),
    settledPieceIds: new Set(),
    ambientActive: false,
    phase: 'idle',
    scatteredPieceIds: new Set(),
  }
}

interface UseAssemblyResult {
  state: AssemblyState
  startAssembly: () => void
  startScatter: () => void
}

/**
 * Pure timing orchestrator for the assembling/watching/scattering phases —
 * no DOM manipulation, no direct animation. It only emits state; components
 * consume it to decide which CSS animation classes to apply.
 */
export function useAssembly(
  sequence: AssemblyEntry[],
  onWatchingStart: () => void,
  onScatterComplete: () => void,
): UseAssemblyResult {
  const [state, setState] = useState<AssemblyState>(buildInitialState)
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())

  // Refs so a caller passing a fresh arrow-function callback each render
  // doesn't force startAssembly/startScatter to change identity or make
  // already-scheduled timers close over a stale callback.
  const onWatchingStartRef = useRef(onWatchingStart)
  const onScatterCompleteRef = useRef(onScatterComplete)
  useEffect(() => {
    onWatchingStartRef.current = onWatchingStart
  }, [onWatchingStart])
  useEffect(() => {
    onScatterCompleteRef.current = onScatterComplete
  }, [onScatterComplete])

  const schedule = useCallback((fn: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timersRef.current.delete(timer)
      fn()
    }, delay)
    timersRef.current.add(timer)
    return timer
  }, [])

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current.clear()
  }, [])

  useEffect(() => clearAllTimers, [clearAllTimers])

  const startAssembly = useCallback(() => {
    clearAllTimers()
    setState({ ...buildInitialState(), phase: 'entering' })

    const beginWatching = (delay: number) => {
      schedule(() => {
        setState((prev) => ({ ...prev, phase: 'watching', ambientActive: true }))
        schedule(() => onWatchingStartRef.current(), WATCHING_HOLD_MS)
      }, delay)
    }

    if (sequence.length === 0) {
      beginWatching(0)
      return
    }

    let lastSettleAt = 0
    sequence.forEach((entry) => {
      schedule(() => {
        setState((prev) => ({ ...prev, visiblePieceIds: new Set(prev.visiblePieceIds).add(entry.pieceId) }))
      }, entry.enterDelay)

      const settleAt = entry.enterDelay + entry.enterDuration
      lastSettleAt = Math.max(lastSettleAt, settleAt)

      schedule(() => {
        setState((prev) => ({ ...prev, settledPieceIds: new Set(prev.settledPieceIds).add(entry.pieceId) }))
      }, settleAt)
    })

    beginWatching(lastSettleAt)
  }, [sequence, schedule, clearAllTimers])

  const startScatter = useCallback(() => {
    clearAllTimers()
    setState((prev) => ({ ...prev, phase: 'scattering', ambientActive: false }))

    // Foreground pieces scatter first — reverse of assembly order.
    const reversed = [...sequence].reverse()

    const finish = (delay: number) => {
      schedule(() => {
        setState((prev) => ({ ...prev, phase: 'done' }))
        onScatterCompleteRef.current()
      }, delay)
    }

    if (reversed.length === 0) {
      finish(0)
      return
    }

    reversed.forEach((entry, index) => {
      schedule(() => {
        setState((prev) => {
          const settledPieceIds = new Set(prev.settledPieceIds)
          settledPieceIds.delete(entry.pieceId)
          // visiblePieceIds intentionally keeps the piece through its scatter
          // flight — components apply the anim-scatter class (which fades
          // opacity to 0 on its own) once scatteredPieceIds flags it, rather
          // than the piece vanishing from the DOM the instant scatter starts.
          const scatteredPieceIds = new Set(prev.scatteredPieceIds).add(entry.pieceId)
          return { ...prev, settledPieceIds, scatteredPieceIds }
        })
      }, index * SCATTER_STAGGER_MS)
    })

    finish((reversed.length - 1) * SCATTER_STAGGER_MS + SCATTER_ANIM_DURATION_MS)
  }, [sequence, schedule, clearAllTimers])

  return { state, startAssembly, startScatter }
}
