import { cn } from '@/lib/utils/cn'
import type { Level } from '@/types/puzzle'

interface ReferenceSceneProps {
  level: Level
  svgs: Record<string, string>
  className?: string
}

export function ReferenceScene({ level, svgs, className }: ReferenceSceneProps) {
  return (
    <figure
      aria-label="Target room — arrange your pieces to match this"
      className={cn('rounded-xl overflow-hidden border border-border', className)}
    >
      <div className={cn('puzzle-canvas relative', level.backgroundClass)} aria-hidden="true">
        {level.pieces.map((piece) => (
          <div
            key={piece.id}
            className="absolute"
            style={{
              left: `${piece.target.x}%`,
              top: `${piece.target.y}%`,
              width: `${piece.target.w}%`,
              height: `${piece.target.h}%`,
              transform: 'translate(-50%, -50%)',
            }}
            dangerouslySetInnerHTML={{ __html: svgs[piece.kitbitzId] ?? '' }}
          />
        ))}
      </div>
      <figcaption className="sr-only">
        The target arrangement shows: {level.pieces.map((p) => p.label).join(', ')}
      </figcaption>
    </figure>
  )
}
