'use client'

import { useEffect, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useKitbitz } from '@/hooks/use-kitbitz'
import { usePuzzle } from '@/hooks/use-puzzle'
import { useTimer } from '@/hooks/use-timer'
import { getUTCDateString } from '@/lib/levels'
import { LoadingSkeleton, ErrorState } from '@/components/ui'
import { PuzzleCanvas, CANVAS_DROPPABLE_ID } from './puzzle-canvas'
import { PiecesTray } from './pieces-tray'
import { CompletionCard } from './completion-card'
import { TimerDisplay } from './timer-display'
import type { Level, Position } from '@/types/puzzle'
import type { PlacedPieceView } from '@/hooks/use-puzzle'

interface PuzzleShellProps {
  level: Level
}

/** Percentage position (within the canvas droppable) that a drag is currently over, or null if not over the canvas. */
function computeCanvasPosition(event: DragMoveEvent | DragEndEvent): Position | null {
  if (event.over?.id !== CANVAS_DROPPABLE_ID) return null
  const activeRect = event.active.rect.current.translated
  const overRect = event.over.rect
  if (!activeRect) return null
  const centerX = activeRect.left + activeRect.width / 2
  const centerY = activeRect.top + activeRect.height / 2
  return {
    x: ((centerX - overRect.left) / overRect.width) * 100,
    y: ((centerY - overRect.top) / overRect.height) * 100,
  }
}

function DragPreview({ svgMarkup }: { svgMarkup: string }) {
  return (
    <div
      className="flex items-center justify-center rounded-full bg-white p-2"
      style={{
        width: 83,
        height: 83,
        boxShadow: '0 16px 48px rgba(0,0,0,0.3)',
        transform: 'rotate(2deg) scale(1.15)',
      }}
    >
      <div className="h-full w-full" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
    </div>
  )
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

function findNewPlacement(
  level: Level,
  prev: Map<string, PlacedPieceView>,
  next: Map<string, PlacedPieceView>,
): PlacedPieceView | null {
  for (const [pieceId, placement] of next) {
    if (!prev.has(pieceId)) {
      const piece = level.pieces.find((p) => p.id === pieceId)
      return piece ? placement : null
    }
  }
  return null
}

export function PuzzleShell({ level }: PuzzleShellProps) {
  const { svgs, backdropSvgUrls, isLoading, error: assetError, retry: retryAssets } = useKitbitz(level)
  const puzzle = usePuzzle(level)
  const { phase, placedPieces, levelScore, error, retry, streak } = puzzle
  const { elapsed, formattedTime, isRunning, startTimer, stopTimer, reset: resetTimer } = useTimer()

  const prevPlacedRef = useRef<Map<string, PlacedPieceView>>(placedPieces)
  const [placementAnnouncement, setPlacementAnnouncement] = useState('')
  const [statusAnnouncement, setStatusAnnouncement] = useState('')
  const [dragLandingPosition, setDragLandingPosition] = useState<Position | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 5 } }),
  )

  function handleDragStart(event: DragStartEvent) {
    puzzle.startDrag(String(event.active.id))
  }

  function handleDragMove(event: DragMoveEvent) {
    setDragLandingPosition(computeCanvasPosition(event))
  }

  function handleDragEnd(event: DragEndEvent) {
    const position = computeCanvasPosition(event)
    if (position) puzzle.placePiece(String(event.active.id), position)
    setDragLandingPosition(null)
    puzzle.endDrag()
  }

  function handleDragCancel() {
    setDragLandingPosition(null)
    puzzle.endDrag()
  }

  const activePiece = level.pieces.find((p) => p.id === puzzle.activePieceId)

  useEffect(() => {
    const newPlacement = findNewPlacement(level, prevPlacedRef.current, placedPieces)
    if (newPlacement) {
      const piece = level.pieces.find((p) => p.id === newPlacement.pieceId)
      if (piece) {
        setPlacementAnnouncement(newPlacement.isCorrect ? `${piece.label} placed correctly.` : `${piece.label} — try a different position.`)
      }
    }
    prevPlacedRef.current = placedPieces
  }, [placedPieces, level])

  useEffect(() => {
    if (assetError || error) {
      setStatusAnnouncement(`Error loading puzzle: ${assetError ?? error}`)
    } else if (isLoading) {
      setStatusAnnouncement('Loading puzzle…')
    } else if (phase === 'assembling') {
      setStatusAnnouncement(`${level.name} loaded. Watch carefully.`)
    } else if (phase === 'placing') {
      setStatusAnnouncement(`Place the pieces from memory. ${level.pieces.length} pieces to place.`)
    } else if (phase === 'complete' && levelScore) {
      setStatusAnnouncement(`Puzzle complete! Score ${levelScore.totalScore} of 100, ${levelScore.stars} stars.`)
    }
  }, [isLoading, assetError, error, phase, level, levelScore])

  useEffect(() => {
    if (phase === 'placing' && !isRunning) startTimer()
    if (phase === 'scoring') stopTimer()
    if (phase === 'assembling') resetTimer()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- isRunning intentionally excluded: only the phase transition should (re)fire this, not every tick
  }, [phase, startTimer, stopTimer, resetTimer])

  function handleRetry() {
    retry()
    retryAssets()
  }

  const titleOverlay = (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col items-center justify-center gap-0.5"
      style={{ height: 'var(--title-h)', background: 'linear-gradient(to bottom, rgba(0,0,0,0.3), transparent)' }}
    >
      <h1 className="text-base font-semibold text-white" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
        {level.name}
      </h1>
      <p className="text-sm font-normal text-white/90" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
        Kitbitz Puzzle · {formatTodayUTC()}
      </p>
    </div>
  )

  if (phase === 'already-played') {
    return (
      <div className="puzzle-root bg-bg">
        {titleOverlay}
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {statusAnnouncement}
        </div>
        <div id="puzzle-canvas" tabIndex={-1} className="absolute inset-0">
          <CompletionCard elapsed={0} level={level} streak={streak} onReset={() => window.location.reload()} className="z-50" />
        </div>
      </div>
    )
  }

  return (
    <div className="puzzle-root bg-bg">
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {statusAnnouncement}
      </div>

      {phase === 'error' || assetError ? (
        <div className="flex h-full items-center justify-center p-4">
          <ErrorState id="puzzle-canvas" onRetry={handleRetry} message={assetError ?? error ?? undefined} className="w-full max-w-2xl" />
        </div>
      ) : phase === 'loading' ? (
        <div className="flex h-full items-center justify-center p-4">
          <LoadingSkeleton id="puzzle-canvas" className="max-w-4xl" />
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <PuzzleCanvas
            level={level}
            svgs={svgs}
            backdropSvgUrls={backdropSvgUrls}
            phase={phase}
            assemblySequence={puzzle.assemblySequence}
            assemblyState={puzzle.assemblyState}
            placedPieces={placedPieces}
            dragLandingPosition={dragLandingPosition}
            announcement={placementAnnouncement}
          />

          {phase === 'placing' && puzzle.canWatchAgain && (
            <button
              type="button"
              onClick={puzzle.triggerWatchAgain}
              className="anim-watch-again-pulse absolute left-4 top-4 z-30 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white shadow-sm backdrop-blur-[8px] transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Replay (+0:30)
            </button>
          )}

          <TimerDisplay formattedTime={formattedTime} className="absolute right-4 top-4 z-30 rounded-full bg-black/40 px-3 py-1 text-sm font-mono text-white shadow-sm backdrop-blur-[8px] tabular-nums" />

          {phase === 'complete' && levelScore && (
            <CompletionCard
              elapsed={elapsed}
              level={level}
              streak={streak}
              levelScore={levelScore}
              onReset={() => window.location.reload()}
              className="z-50"
            />
          )}

          {(phase === 'assembling' || phase === 'placing') && (
            <p
              className="pointer-events-none absolute inset-x-0 z-30 animate-fade-in text-center text-sm text-white/80"
              style={{ bottom: 'calc(var(--tray-h) + 8px)', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
            >
              {phase === 'assembling' ? 'Watch carefully…' : 'Place the pieces from memory'}
            </p>
          )}

          <PiecesTray trayPieces={level.pieces.filter((p) => puzzle.trayPieceIds.includes(p.id))} svgs={svgs} />

          <DragOverlay dropAnimation={null} zIndex={50}>
            {activePiece && <DragPreview svgMarkup={svgs[activePiece.kitbitzId] ?? ''} />}
          </DragOverlay>
        </DndContext>
      )}

      {titleOverlay}
    </div>
  )
}
