'use client'

import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { cn } from '@/lib/utils/cn'
import { CITY_PAVEMENT_ASSET_ID } from '@/hooks/use-kitbitz'
import type { WrongDropEvent } from '@/hooks/use-puzzle'
import { SceneBackground } from './scene-background'
import { Silhouette, svgToDataUri, type SilhouetteState } from './silhouette'
import { ReferenceScene } from './reference-scene'
import { TimerDisplay } from './timer-display'
import type { Level, PuzzleState } from '@/types/puzzle'

export const CANVAS_DROPPABLE_ID = 'puzzle-canvas'

/** Matches styles/animations.css's anim-silhouette-dissolve duration. */
const DISSOLVE_HOLD_MS = 500
/** Matches styles/animations.css's anim-silhouette-shake duration. */
const SHAKE_HOLD_MS = 400

interface PuzzleCanvasProps {
  level: Level
  svgs: Record<string, string>
  state: PuzzleState
  wrongDrop: WrongDropEvent | null
  hoveredPieceId: string | null
  keyboardLockedIds: Set<string>
  snapAnnouncement: string
  formattedTime: string
  className?: string
}

interface LockedPieceProps {
  label: string
  svgMarkup: string
  target: { x: number; y: number; w: number; h: number }
  entranceAnimation: string
  ambientAnimation?: string
}

function LockedPiece({ label, svgMarkup, target, entranceAnimation, ambientAnimation }: LockedPieceProps) {
  return (
    <div
      role="img"
      aria-label={`${label} puzzle piece, placed`}
      className={cn('absolute', entranceAnimation, ambientAnimation)}
      style={{
        left: `${target.x}%`,
        top: `${target.y}%`,
        width: `${target.w}%`,
        height: `${target.h}%`,
        transform: 'translate(-50%, -50%)',
      }}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  )
}

/** Tracks which pieceIds are mid-transition (dissolving in / shaking) so their
 * silhouette can hold that visual state for the animation's full duration —
 * state.pieces flips to 'locked'/'tray' immediately on drop, well before the
 * CSS animation finishes playing. */
function useTransientSilhouetteState(
  level: Level,
  state: PuzzleState,
  wrongDrop: WrongDropEvent | null,
): { justLockedIds: Set<string>; shakingPieceId: string | null } {
  const [justLockedIds, setJustLockedIds] = useState<Set<string>>(new Set())
  const [shakingPieceId, setShakingPieceId] = useState<string | null>(null)
  const prevPiecesRef = useRef(state.pieces)
  const prevWrongDropTokenRef = useRef<number | null>(null)

  useEffect(() => {
    const prevPieces = prevPiecesRef.current
    const justLocked = level.pieces.filter((piece) => prevPieces[piece.id] !== 'locked' && state.pieces[piece.id] === 'locked')
    prevPiecesRef.current = state.pieces
    if (justLocked.length === 0) return

    setJustLockedIds((current) => {
      const next = new Set(current)
      justLocked.forEach((piece) => next.add(piece.id))
      return next
    })

    const timers = justLocked.map((piece) =>
      setTimeout(() => {
        setJustLockedIds((current) => {
          const next = new Set(current)
          next.delete(piece.id)
          return next
        })
      }, DISSOLVE_HOLD_MS),
    )
    return () => timers.forEach(clearTimeout)
  }, [level.pieces, state.pieces])

  useEffect(() => {
    if (!wrongDrop || wrongDrop.token === prevWrongDropTokenRef.current) return
    prevWrongDropTokenRef.current = wrongDrop.token
    setShakingPieceId(wrongDrop.pieceId)
    const timer = setTimeout(() => setShakingPieceId(null), SHAKE_HOLD_MS)
    return () => clearTimeout(timer)
  }, [wrongDrop])

  return { justLockedIds, shakingPieceId }
}

export const PuzzleCanvas = forwardRef<HTMLDivElement, PuzzleCanvasProps>(function PuzzleCanvas(
  {
    level,
    svgs,
    state,
    wrongDrop,
    hoveredPieceId,
    keyboardLockedIds,
    snapAnnouncement,
    formattedTime,
    className,
  },
  ref,
) {
  const { setNodeRef } = useDroppable({ id: CANVAS_DROPPABLE_ID })
  const { justLockedIds, shakingPieceId } = useTransientSilhouetteState(level, state, wrongDrop)

  const pavementTileUrl = useMemo(() => {
    const markup = svgs[CITY_PAVEMENT_ASSET_ID]
    return markup ? svgToDataUri(markup) : undefined
  }, [svgs])

  const silhouettePieces = level.pieces.filter((piece) => state.pieces[piece.id] !== 'locked' || justLockedIds.has(piece.id))

  return (
    <div
      role="region"
      aria-label="Puzzle canvas — drop furniture pieces here"
      id="puzzle-canvas"
      tabIndex={-1}
      className={cn(
        'puzzle-canvas focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
      ref={(node) => {
        setNodeRef(node)
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
    >
      <SceneBackground kit={level.kit} levelId={level.id} backgroundClass={level.backgroundClass} pavementTileUrl={pavementTileUrl} />

      <div aria-hidden="true">
        {silhouettePieces.map((piece) => {
          let silhouetteState: SilhouetteState = 'idle'
          if (justLockedIds.has(piece.id)) silhouetteState = 'correct'
          else if (shakingPieceId === piece.id) silhouetteState = 'wrong'
          else if (hoveredPieceId === piece.id) silhouetteState = 'hover'

          return (
            <Silhouette
              key={piece.id}
              svgMarkup={svgs[piece.kitbitzId] ?? ''}
              target={piece.target}
              state={silhouetteState}
            />
          )
        })}
      </div>

      {level.pieces.map((piece) => {
        if (state.pieces[piece.id] !== 'locked') return null
        const svgMarkup = svgs[piece.kitbitzId] ?? ''
        const entranceAnimation = keyboardLockedIds.has(piece.id) ? piece.animation.entrance : 'anim-piece-place'
        return (
          <LockedPiece
            key={piece.id}
            label={piece.label}
            svgMarkup={svgMarkup}
            target={piece.target}
            entranceAnimation={entranceAnimation}
            ambientAnimation={state.complete ? piece.animation.ambient : undefined}
          />
        )
      })}

      <ReferenceScene level={level} svgs={svgs} />
      <TimerDisplay
        formattedTime={formattedTime}
        className="absolute right-3 top-3 z-20 rounded-full bg-white/90 px-3 py-1 text-sm font-mono text-text-primary shadow-sm backdrop-blur-[4px] tabular-nums"
      />

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {snapAnnouncement}
      </div>
    </div>
  )
})
