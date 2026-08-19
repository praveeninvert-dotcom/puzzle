'use client'

import { useEffect, useRef, useState } from 'react'
import { useKitbitz } from '@/hooks/use-kitbitz'
import { usePuzzle } from '@/hooks/use-puzzle'
import { useTimer } from '@/hooks/use-timer'
import { getUTCDateString } from '@/lib/levels'
import { LoadingSkeleton, ErrorState } from '@/components/ui'
import { PuzzleCanvas } from './puzzle-canvas'
import { PiecesTray } from './pieces-tray'
import { CompletionCard } from './completion-card'
import type { Level } from '@/types/puzzle'
import type { PlacedPieceView } from '@/hooks/use-puzzle'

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
  const { svgs, isLoading, error: assetError, retry: retryAssets } = useKitbitz(level)
  const puzzle = usePuzzle(level)
  const { phase, placedPieces, levelScore, error, retry, streak } = puzzle
  const { elapsed, formattedTime, isRunning, startTimer, stopTimer, reset: resetTimer } = useTimer()

  const prevPlacedRef = useRef<Map<string, PlacedPieceView>>(placedPieces)
  const [placementAnnouncement, setPlacementAnnouncement] = useState('')
  const [statusAnnouncement, setStatusAnnouncement] = useState('')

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

  if (phase === 'already-played') {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-4 py-6">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">{level.name}</h1>
        <p className="text-sm text-text-secondary mb-6">Kitbitz Puzzle · {formatTodayUTC()}</p>
        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {statusAnnouncement}
        </div>
        <div id="puzzle-canvas" tabIndex={-1} className="relative w-full max-w-md aspect-[2/1]">
          <CompletionCard elapsed={0} level={level} streak={streak} onReset={() => window.location.reload()} />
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

      {phase === 'error' || assetError ? (
        <ErrorState id="puzzle-canvas" onRetry={handleRetry} message={assetError ?? error ?? undefined} className="w-full max-w-2xl" />
      ) : phase === 'loading' ? (
        <LoadingSkeleton id="puzzle-canvas" className="max-w-4xl" />
      ) : (
        <>
          <div className="relative w-full max-w-4xl">
            <PuzzleCanvas
              level={level}
              svgs={svgs}
              phase={phase}
              assemblySequence={puzzle.assemblySequence}
              assemblyState={puzzle.assemblyState}
              placedPieces={placedPieces}
              selectedPieceId={puzzle.selectedPieceId}
              placePiece={puzzle.placePiece}
              onReselect={puzzle.reselectPlacedPiece}
              canWatchAgain={puzzle.canWatchAgain}
              onWatchAgain={puzzle.triggerWatchAgain}
              formattedTime={formattedTime}
              announcement={placementAnnouncement}
            />
            {phase === 'complete' && levelScore && (
              <CompletionCard elapsed={elapsed} level={level} streak={streak} levelScore={levelScore} onReset={() => window.location.reload()} />
            )}
          </div>

          {phase === 'assembling' && (
            <p className="mt-4 animate-fade-in text-sm text-text-secondary transition-opacity">Watch carefully…</p>
          )}
          {phase === 'placing' && <p className="mt-4 animate-fade-in text-sm text-text-secondary">Place the pieces from memory</p>}

          <PiecesTray
            level={level}
            svgs={svgs}
            trayPieceIds={puzzle.trayPieceIds}
            selectedPieceId={puzzle.selectedPieceId}
            onSelect={puzzle.selectPiece}
            onDeselect={puzzle.deselectPiece}
            className="mt-4"
          />
        </>
      )}
    </div>
  )
}
