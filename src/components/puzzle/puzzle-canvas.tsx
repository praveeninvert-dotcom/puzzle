'use client'

import { useMemo, useRef, type CSSProperties, type MouseEvent } from 'react'
import { cn } from '@/lib/utils/cn'
import { CITY_PAVEMENT_ASSET_ID } from '@/hooks/use-kitbitz'
import type { AssemblyState } from '@/hooks/use-assembly'
import type { PlacedPieceView } from '@/hooks/use-puzzle'
import { PlacedPiece } from './placed-piece'
import { SceneBackground } from './scene-background'
import { TimerDisplay } from './timer-display'
import type { Level, Position } from '@/types/puzzle'
import type { AssemblyEntry, PuzzlePhase } from '@/types/memory-puzzle'

const ENTER_CLASS: Record<AssemblyEntry['enterFrom'], string> = {
  bottom: 'anim-enter-from-bottom',
  top: 'anim-enter-from-top',
  left: 'anim-enter-from-left',
  right: 'anim-enter-from-right',
}

/** djb2 string hash — deterministic so a given piece always scatters the same direction. */
function hashString(value: string): number {
  let hash = 5381
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 33) ^ value.charCodeAt(i)
  }
  return hash >>> 0
}

/** City-kit's pavement tile is inlined SVG cached the same way as piece markup — see use-kitbitz.ts. */
function svgToDataUri(svgMarkup: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svgMarkup)}`
}

function getScatterStyle(pieceId: string): CSSProperties {
  const hash = hashString(pieceId)
  const angleRad = (hash % 360) * (Math.PI / 180)
  const distance = 150
  return {
    '--scatter-x': `${Math.cos(angleRad) * distance}%`,
    '--scatter-y': `${Math.sin(angleRad) * distance}%`,
    '--scatter-rotate': hash % 2 === 0 ? '20deg' : '-20deg',
  } as CSSProperties
}

interface PuzzleCanvasProps {
  level: Level
  svgs: Record<string, string>
  phase: PuzzlePhase
  assemblySequence: AssemblyEntry[]
  assemblyState: AssemblyState
  placedPieces: Map<string, PlacedPieceView>
  selectedPieceId: string | null
  placePiece: (pieceId: string, position: Position) => void
  onReselect: (pieceId: string) => void
  canWatchAgain: boolean
  onWatchAgain: () => void
  formattedTime: string
  announcement: string
  className?: string
}

const ASSEMBLY_PHASES: PuzzlePhase[] = ['assembling', 'watching']

export function PuzzleCanvas({
  level,
  svgs,
  phase,
  assemblySequence,
  assemblyState,
  placedPieces,
  selectedPieceId,
  placePiece,
  onReselect,
  canWatchAgain,
  onWatchAgain,
  formattedTime,
  announcement,
  className,
}: PuzzleCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)

  const pavementTileUrl = useMemo(() => {
    const markup = svgs[CITY_PAVEMENT_ASSET_ID]
    return markup ? svgToDataUri(markup) : undefined
  }, [svgs])

  const isAssemblyPhase = ASSEMBLY_PHASES.includes(phase)
  const isPlacementPhase = phase === 'placing' || phase === 'scoring' || phase === 'complete'

  function handleCanvasClick(event: MouseEvent<HTMLDivElement>) {
    if (phase !== 'placing' || !selectedPieceId) return
    const canvasEl = canvasRef.current
    if (!canvasEl) return
    const rect = canvasEl.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    placePiece(selectedPieceId, { x, y })
  }

  return (
    <div
      role="application"
      aria-label={`Puzzle canvas — ${phase === 'placing' ? 'click to place the selected piece' : 'watch the scene'}`}
      id="puzzle-canvas"
      tabIndex={-1}
      onClick={handleCanvasClick}
      className={cn('puzzle-canvas focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', className)}
      ref={canvasRef}
    >
      <SceneBackground kit={level.kit} levelId={level.id} backgroundClass={level.backgroundClass} pavementTileUrl={pavementTileUrl} />

      {isAssemblyPhase &&
        assemblySequence.map((entry) => {
          if (!assemblyState.visiblePieceIds.has(entry.pieceId)) return null
          const piece = level.pieces.find((p) => p.id === entry.pieceId)
          if (!piece) return null
          const isScattering = assemblyState.scatteredPieceIds.has(entry.pieceId)
          return (
            <PlacedPiece
              key={piece.id}
              pieceId={piece.id}
              label={piece.label}
              svgMarkup={svgs[piece.kitbitzId] ?? ''}
              size={{ w: piece.target.w, h: piece.target.h }}
              position={{ x: piece.target.x, y: piece.target.y }}
              phase={phase}
              enterClass={ENTER_CLASS[entry.enterFrom]}
              ambientClass={entry.ambientClass}
              isSettled={assemblyState.settledPieceIds.has(entry.pieceId)}
              showAmbient={assemblyState.ambientActive && assemblyState.settledPieceIds.has(entry.pieceId)}
              isScattering={isScattering}
              extraStyle={isScattering ? getScatterStyle(piece.id) : undefined}
            />
          )
        })}

      {isPlacementPhase &&
        Array.from(placedPieces.values()).map((placement) => {
          const piece = level.pieces.find((p) => p.id === placement.pieceId)
          if (!piece) return null
          // The completion card's screenshot wants the clean, correctly
          // assembled scene, not wherever the player actually clicked.
          const position = phase === 'complete' ? { x: piece.target.x, y: piece.target.y } : placement.position
          return (
            <PlacedPiece
              key={piece.id}
              pieceId={piece.id}
              label={piece.label}
              svgMarkup={svgs[piece.kitbitzId] ?? ''}
              size={{ w: piece.target.w, h: piece.target.h }}
              position={position}
              phase={phase}
              animationState={phase === 'complete' ? 'settled' : placement.animationState}
              isCorrect={phase === 'complete' ? true : placement.isCorrect}
              onReselect={onReselect}
            />
          )
        })}

      {phase === 'placing' && canWatchAgain && (
        <button
          type="button"
          onClick={onWatchAgain}
          className="anim-watch-again-pulse absolute left-3 top-3 z-20 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-text-primary shadow-sm backdrop-blur-[4px] transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Replay (+0:30)
        </button>
      )}

      <TimerDisplay
        formattedTime={formattedTime}
        className="absolute right-3 top-3 z-20 rounded-full bg-white/90 px-3 py-1 text-sm font-mono text-text-primary shadow-sm backdrop-blur-[4px] tabular-nums"
      />

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </div>
  )
}
