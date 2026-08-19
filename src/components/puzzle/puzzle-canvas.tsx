'use client'

import { useDroppable } from '@dnd-kit/core'
import { useMemo, type CSSProperties } from 'react'
import { cn } from '@/lib/utils/cn'
import { CITY_PAVEMENT_ASSET_ID } from '@/hooks/use-kitbitz'
import type { AssemblyState } from '@/hooks/use-assembly'
import type { PlacedPieceView } from '@/hooks/use-puzzle'
import { PlacedPiece } from './placed-piece'
import { SceneBackground } from './scene-background'
import type { Level, Position } from '@/types/puzzle'
import type { AssemblyEntry, PuzzlePhase } from '@/types/memory-puzzle'

/** Droppable id the canvas registers with dnd-kit — PuzzleShell's onDragEnd checks drops against this. */
export const CANVAS_DROPPABLE_ID = 'puzzle-canvas'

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
  backdropSvgUrls: Map<string, string>
  phase: PuzzlePhase
  assemblySequence: AssemblyEntry[]
  assemblyState: AssemblyState
  placedPieces: Map<string, PlacedPieceView>
  /** Percentage coords (within this canvas) of the active drag's landing point, or null when not dragging over the canvas. */
  dragLandingPosition: Position | null
  announcement: string
  className?: string
}

const ASSEMBLY_PHASES: PuzzlePhase[] = ['assembling', 'watching']

export function PuzzleCanvas({
  level,
  svgs,
  backdropSvgUrls,
  phase,
  assemblySequence,
  assemblyState,
  placedPieces,
  dragLandingPosition,
  announcement,
  className,
}: PuzzleCanvasProps) {
  const { setNodeRef } = useDroppable({ id: CANVAS_DROPPABLE_ID })

  const pavementTileUrl = useMemo(() => {
    const markup = svgs[CITY_PAVEMENT_ASSET_ID]
    return markup ? svgToDataUri(markup) : undefined
  }, [svgs])

  const isAssemblyPhase = ASSEMBLY_PHASES.includes(phase)
  const isPlacementPhase = phase === 'placing' || phase === 'scoring' || phase === 'complete'

  return (
    <div className={cn('puzzle-stage', level.backgroundClass)}>
      <SceneBackground
        kit={level.kit}
        levelId={level.id}
        backgroundClass={level.backgroundClass}
        pavementTileUrl={pavementTileUrl}
        levelPieceIds={level.pieces.map((piece) => piece.kitbitzId)}
        backdropSvgUrls={backdropSvgUrls}
      />

      <div
        role="application"
        aria-label={`Puzzle canvas — ${phase === 'placing' ? 'drag pieces onto the scene' : 'watch the scene'}`}
        id={CANVAS_DROPPABLE_ID}
        tabIndex={-1}
        className={cn('puzzle-canvas', className)}
        ref={setNodeRef}
      >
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
              />
            )
          })}

        {dragLandingPosition && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 rounded-full"
            style={{
              left: `${dragLandingPosition.x}%`,
              top: `${dragLandingPosition.y}%`,
              width: 60,
              height: 20,
              transform: 'translate(-50%, calc(-50% + 40px))',
              background: 'rgba(0, 0, 0, 0.2)',
              filter: 'blur(8px)',
            }}
          />
        )}

        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </div>
      </div>
    </div>
  )
}
