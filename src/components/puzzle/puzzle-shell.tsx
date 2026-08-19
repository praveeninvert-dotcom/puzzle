'use client'

import { useEffect, useRef, useState } from 'react'
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragCancelEvent,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { restrictToWindowEdges } from '@dnd-kit/modifiers'
import { useKitbitz } from '@/hooks/use-kitbitz'
import { usePuzzle, isWithinSnapRadius } from '@/hooks/use-puzzle'
import { useTimer } from '@/hooks/use-timer'
import { useStreak } from '@/hooks/use-streak'
import { getUTCDateString } from '@/lib/levels'
import { LoadingSkeleton, ErrorState } from '@/components/ui'
import { PuzzleCanvas, CANVAS_DROPPABLE_ID } from './puzzle-canvas'
import { PiecesTray } from './pieces-tray'
import { CompletionCard } from './completion-card'
import type { Level, PuzzleState } from '@/types/puzzle'

interface PuzzleShellProps {
  level: Level
}

function formatTodayUTC(): string {
  const isoDate = getUTCDateString()
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function findNewlyLockedPiece(level: Level, prev: PuzzleState['pieces'], next: PuzzleState['pieces']) {
  return level.pieces.find((piece) => prev[piece.id] !== 'locked' && next[piece.id] === 'locked')
}

export function PuzzleShell({ level }: PuzzleShellProps) {
  const { svgs, isLoading, error, retry } = useKitbitz(level)
  const { state, wrongDrop, startDrag, dropPiece, keyboardPlace, reset: resetPuzzle } = usePuzzle(level)
  const { elapsed, formattedTime, isRunning, startTimer, stopTimer, reset: resetTimer } = useTimer()
  const { streak, todayComplete, recordCompletion } = useStreak()
  const canvasRef = useRef<HTMLDivElement>(null)
  const prevPiecesRef = useRef<PuzzleState['pieces']>(state.pieces)
  const keyboardLockedIdsRef = useRef<Set<string>>(new Set())
  const [snapAnnouncement, setSnapAnnouncement] = useState('')
  const [statusAnnouncement, setStatusAnnouncement] = useState('')
  const [forcePlay, setForcePlay] = useState(false)
  const [hoveredPieceId, setHoveredPieceId] = useState<string | null>(null)

  useEffect(() => {
    const newlyLocked = findNewlyLockedPiece(level, prevPiecesRef.current, state.pieces)
    if (newlyLocked) {
      setSnapAnnouncement(`${newlyLocked.label} placed. ${state.lockedCount} of ${level.pieces.length} pieces in position.`)
    }
    prevPiecesRef.current = state.pieces
  }, [state.pieces, state.lockedCount, level])

  useEffect(() => {
    if (error) {
      setStatusAnnouncement(`Error loading puzzle: ${error}`)
    } else if (isLoading) {
      setStatusAnnouncement('Loading puzzle…')
    } else {
      setStatusAnnouncement(`${level.name} loaded. ${level.pieces.length} pieces to place.`)
    }
  }, [isLoading, error, level])

  useEffect(() => {
    if (state.complete) {
      stopTimer()
      recordCompletion()
      setStatusAnnouncement(`Puzzle complete! You finished in ${formattedTime}.`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- formattedTime intentionally excluded: only the completion transition should fire this, not every timer tick
  }, [state.complete, stopTimer, recordCompletion])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } }),
  )

  function handleDragStart(event: DragStartEvent) {
    if (!isRunning) startTimer()
    document.body.style.cursor = 'grabbing'
    startDrag(String(event.active.id))
  }

  function handleDragMove(event: DragMoveEvent) {
    const pieceId = String(event.active.id)
    const piece = level.pieces.find((p) => p.id === pieceId)
    const canvasEl = canvasRef.current
    const draggedRect = event.active.rect.current.translated

    if (!piece || !canvasEl || !draggedRect) {
      setHoveredPieceId(null)
      return
    }

    const canvasRect = canvasEl.getBoundingClientRect()
    const centerX = draggedRect.left + draggedRect.width / 2
    const centerY = draggedRect.top + draggedRect.height / 2
    const xPercent = ((centerX - canvasRect.left) / canvasRect.width) * 100
    const yPercent = ((centerY - canvasRect.top) / canvasRect.height) * 100

    const isHovering = isWithinSnapRadius({ x: xPercent, y: yPercent }, { x: piece.target.x, y: piece.target.y }, piece.snapRadius)
    setHoveredPieceId(isHovering ? pieceId : null)
  }

  function handleKeyboardPlace(pieceId: string) {
    if (!isRunning) startTimer()
    keyboardLockedIdsRef.current.add(pieceId)
    keyboardPlace(pieceId)
  }

  function endDrag() {
    document.body.style.cursor = ''
    setHoveredPieceId(null)
  }

  function handleDragCancel(event: DragCancelEvent) {
    // A cancelled drag (Escape key) still leaves the piece in the 'dragging'
    // state unless we resolve it — treat it as a miss so it bounces back to
    // the tray instead of vanishing from both the tray and the canvas.
    dropPiece(String(event.active.id), -1, -1)
    endDrag()
  }

  function handleDragEnd(event: DragEndEvent) {
    const pieceId = String(event.active.id)
    const canvasEl = canvasRef.current
    const draggedRect = event.active.rect.current.translated

    if (event.over?.id === CANVAS_DROPPABLE_ID && canvasEl && draggedRect) {
      const canvasRect = canvasEl.getBoundingClientRect()
      const centerX = draggedRect.left + draggedRect.width / 2
      const centerY = draggedRect.top + draggedRect.height / 2
      const xPercent = ((centerX - canvasRect.left) / canvasRect.width) * 100
      const yPercent = ((centerY - canvasRect.top) / canvasRect.height) * 100
      dropPiece(pieceId, xPercent, yPercent)
    } else {
      // Dropped outside the canvas entirely — same as a missed drop, bounce back to the tray.
      dropPiece(pieceId, -1, -1)
    }

    endDrag()
  }

  function handleReset() {
    resetPuzzle()
    resetTimer()
    keyboardLockedIdsRef.current.clear()
    canvasRef.current?.focus()
  }

  // Session-only override: lets "Play again" load the normal puzzle flow
  // without touching localStorage or the streak itself (R-043).
  const showAlreadyPlayed = todayComplete && !forcePlay

  if (showAlreadyPlayed) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-4 py-6">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">{level.name}</h1>
        <p className="text-sm text-text-secondary mb-6">Kitbitz Puzzle · {formatTodayUTC()}</p>
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {statusAnnouncement}
        </div>
        <div id="puzzle-canvas" tabIndex={-1} className="relative w-full max-w-md aspect-[2/1]">
          <CompletionCard elapsed={0} level={level} streak={streak} onReset={() => setForcePlay(true)} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center px-4 py-6">
      <h1 className="text-2xl font-semibold text-text-primary mb-2">{level.name}</h1>
      <p className="text-sm text-text-secondary mb-6">Kitbitz Puzzle · {formatTodayUTC()}</p>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {statusAnnouncement}
      </div>

      {error ? (
        <ErrorState id="puzzle-canvas" onRetry={retry} message={error} className="w-full max-w-2xl" />
      ) : isLoading ? (
        <LoadingSkeleton id="puzzle-canvas" className="max-w-4xl" />
      ) : (
        <DndContext
          sensors={sensors}
          modifiers={[restrictToWindowEdges]}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="relative w-full max-w-4xl">
            <PuzzleCanvas
              ref={canvasRef}
              level={level}
              svgs={svgs}
              state={state}
              wrongDrop={wrongDrop}
              hoveredPieceId={hoveredPieceId}
              keyboardLockedIds={keyboardLockedIdsRef.current}
              snapAnnouncement={snapAnnouncement}
              formattedTime={formattedTime}
            />
            {state.complete && <CompletionCard elapsed={elapsed} level={level} streak={streak} onReset={handleReset} />}
          </div>
          <PiecesTray
            level={level}
            svgs={svgs}
            state={state}
            wrongDrop={wrongDrop}
            onKeyboardPlace={handleKeyboardPlace}
            className="mt-4"
          />
        </DndContext>
      )}
    </div>
  )
}
