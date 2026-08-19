import { useMemo } from 'react'
import { cn } from '@/lib/utils/cn'
import { selectBackdropBuildings, type BackdropHeightClass } from '@/lib/city-backdrop'

interface SceneBackgroundProps {
  kit: string
  levelId: string
  backgroundClass: string
  /** Data URI for the city-kit street pavement tile — undefined until fetched. */
  pavementTileUrl?: string
  /** City-kit only — this level's puzzle piece kitbitzIds, so backdrop buildings never duplicate a piece. */
  levelPieceIds?: string[]
  /** City-kit only — kitbitzId -> CDN sourceUrl, from useKitbitz's backdropSvgUrls. */
  backdropSvgUrls?: Map<string, string>
}

/** PLAN 7-03 layout: fixed left-edge x% per building count, tallest toward the edges. */
const BACKDROP_X_POSITIONS: Record<number, number[]> = {
  1: [42],
  2: [15, 70],
  3: [8, 42, 76],
  4: [5, 25, 60, 82],
  5: [3, 20, 42, 63, 82],
  6: [2, 18, 35, 52, 68, 84],
}

const BACKDROP_HEIGHT_PCT: Record<BackdropHeightClass, number> = {
  tall: 50,
  medium: 35,
  short: 22,
}

function CityBackdropBuildings({
  levelPieceIds,
  backdropSvgUrls,
}: {
  levelPieceIds: string[]
  backdropSvgUrls: Map<string, string>
}) {
  const buildings = useMemo(() => selectBackdropBuildings(levelPieceIds), [levelPieceIds])
  const xPositions = BACKDROP_X_POSITIONS[buildings.length] ?? BACKDROP_X_POSITIONS[5]!

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[55%] overflow-hidden">
      {buildings.map((building, index) => {
        const sourceUrl = backdropSvgUrls.get(building.kitbitzId) ?? building.sourceUrl
        // Backdrop buildings render directly from the CDN sourceUrl (PLAN 7-03), not
        // inlined markup like puzzle pieces — next/image would need remotePatterns
        // config for this third-party asset host, which is out of scope here.
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={building.kitbitzId}
            src={sourceUrl}
            alt=""
            crossOrigin="anonymous"
            className="absolute bottom-0 opacity-[0.85]"
            style={{
              left: `${xPositions[index] ?? xPositions[xPositions.length - 1]}%`,
              height: `${BACKDROP_HEIGHT_PCT[building.heightClass]}%`,
              width: 'auto',
            }}
          />
        )
      })}
      {/* Atmospheric depth — hazier than the foreground street/pieces layer. */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.15) 100%)' }}
      />
    </div>
  )
}

/** djb2 string hash — cheap, deterministic, good enough to seed a PRNG from a level id. */
function hashString(value: string): number {
  let hash = 5381
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 33) ^ value.charCodeAt(i)
  }
  return hash >>> 0
}

/** mulberry32 — small deterministic PRNG so star fields are stable across renders for a given seed. */
function createSeededRandom(seed: number): () => number {
  let state = seed
  return function random() {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Star {
  x: number
  y: number
  size: number
}

function useSeededStars(levelId: string, count: number): Star[] {
  return useMemo(() => {
    const random = createSeededRandom(hashString(levelId))
    return Array.from({ length: count }, () => ({
      x: random() * 100,
      y: random() * 100,
      size: random() < 0.5 ? 1 : 2,
    }))
  }, [levelId, count])
}

function CitySceneBackground({
  pavementTileUrl,
  levelPieceIds,
  backdropSvgUrls,
}: {
  pavementTileUrl?: string
  levelPieceIds: string[]
  backdropSvgUrls: Map<string, string>
}) {
  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-x-0 top-0 h-[55%]"
        style={{ background: 'linear-gradient(to bottom, #c9dff0, #e8f4f8)' }}
      />
      <CityBackdropBuildings levelPieceIds={levelPieceIds} backdropSvgUrls={backdropSvgUrls} />
      <div
        className="absolute inset-x-0 bottom-0 h-[45%] bg-[#c9c2b8]"
        style={
          pavementTileUrl
            ? {
                backgroundImage: `url("${pavementTileUrl}")`,
                backgroundSize: '120px 120px',
                backgroundRepeat: 'repeat',
              }
            : undefined
        }
      />
      <div className="absolute inset-x-0 top-[55%] h-px bg-black/[0.08]" />
    </div>
  )
}

function InteriorSceneBackground({ backgroundClass }: { backgroundClass: string }) {
  return (
    <div className="absolute inset-0">
      <div className={cn('absolute inset-x-0 top-0 h-[52%] brightness-[1.15]', backgroundClass)} />
      <div className="absolute inset-x-0 bottom-0 h-[48%] bg-[#c9a87c]" />
      <div className="absolute inset-x-0 top-[52%] h-[3px] bg-black/[0.06]" />
    </div>
  )
}

function HalloweenSceneBackground() {
  return (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, #1a1025, #2d1b1b)' }}>
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'64\' height=\'64\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
        }}
      />
      <div
        className="absolute rounded-full bg-white"
        style={{
          left: '85%',
          top: '12%',
          width: 40,
          height: 40,
          transform: 'translate(-50%, -50%)',
          boxShadow: '0 0 20px 8px rgba(255, 255, 220, 0.3)',
        }}
      />
    </div>
  )
}

function SpaceSceneBackground({ levelId }: { levelId: string }) {
  const stars = useSeededStars(levelId, 20)
  return (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, #0a0a1a, #0d1b2a)' }}>
      {stars.map((star, index) => (
        <div
          key={index}
          className="absolute rounded-full bg-white"
          style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size }}
        />
      ))}
    </div>
  )
}

function PirateSceneBackground() {
  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-x-0 top-0 h-[45%]"
        style={{ background: 'linear-gradient(to bottom, #1a6b8a, #2d9cbb)' }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[55%]"
        style={{ background: 'linear-gradient(to bottom, #e8d5a3, #d4b896)' }}
      />
      <div className="absolute inset-x-0 top-[45%] h-px bg-white/30" />
    </div>
  )
}

export function SceneBackground({
  kit,
  levelId,
  backgroundClass,
  pavementTileUrl,
  levelPieceIds = [],
  backdropSvgUrls = new Map(),
}: SceneBackgroundProps) {
  switch (kit) {
    case 'city-kit':
      return <CitySceneBackground pavementTileUrl={pavementTileUrl} levelPieceIds={levelPieceIds} backdropSvgUrls={backdropSvgUrls} />
    case 'interior-kit':
      return <InteriorSceneBackground backgroundClass={backgroundClass} />
    case 'halloween-kit':
      return <HalloweenSceneBackground />
    case 'space-kit':
      return <SpaceSceneBackground levelId={levelId} />
    case 'pirate-kit':
      return <PirateSceneBackground />
    default:
      return <div className={cn('absolute inset-0', backgroundClass)} />
  }
}
