'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { getSVGMarkup } from '@/lib/kitbitz'
import { selectBackdropBuildings } from '@/lib/city-backdrop'
import type { Level } from '@/types/puzzle'

const SESSION_CACHE_PREFIX = 'svg:'
const BACKDROP_CACHE_PREFIX = 'kitbitz-backdrop-'

/**
 * City-kit scene backgrounds tile this pavement SVG as a repeating CSS
 * background (see scene-background.tsx). Verified live against
 * search_illustrations on 2026-08-18 — real catalog asset ID, not a guess.
 */
export const CITY_PAVEMENT_ASSET_ID = 'city-kit:Street tiles city@2x'

interface UseKitbitzResult {
  svgs: Record<string, string>
  /** City-kit only — kitbitzId -> CDN sourceUrl for backdrop buildings behind this level's puzzle pieces. */
  backdropSvgUrls: Map<string, string>
  isLoading: boolean
  error: string | null
  retry: () => void
}

function writeCachedBackdropUrl(kitbitzId: string, sourceUrl: string): void {
  try {
    sessionStorage.setItem(`${BACKDROP_CACHE_PREFIX}${kitbitzId}`, sourceUrl)
  } catch {
    console.error('[useKitbitz] sessionStorage write failed for backdrop building — continuing without cache')
  }
}

function readCachedSVG(kitbitzId: string): string | null {
  try {
    const cached = sessionStorage.getItem(`${SESSION_CACHE_PREFIX}${kitbitzId}`)
    return cached && cached.startsWith('<svg') ? cached : null
  } catch {
    return null
  }
}

function writeCachedSVG(kitbitzId: string, svg: string): void {
  try {
    sessionStorage.setItem(`${SESSION_CACHE_PREFIX}${kitbitzId}`, svg)
  } catch {
    console.error('[useKitbitz] sessionStorage write failed — continuing without cache')
  }
}

/**
 * Fetches SVG markup for today's level, checking sessionStorage first so
 * each kitbitzId triggers at most one MCP round trip per browser session.
 * Errors are captured as a string, never thrown, so a down MCP endpoint
 * degrades to a friendly error state instead of a crash.
 */
export function useKitbitz(level: Level): UseKitbitzResult {
  const [svgs, setSvgs] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  // Backdrop building sourceUrls are hardcoded in CITY_BACKDROP_POOL (PLAN
  // 7-01's live prepare_asset_pack research) — no extra MCP round trip is
  // needed to resolve them, only the puzzle pieces + pavement tile go through
  // fetchSVGMarkup below. They're still written to sessionStorage so a cache
  // read exists per PLAN 7-03's spec, even though the value is static.
  const backdropSvgUrls = useMemo(() => {
    if (level.kit !== 'city-kit') return new Map<string, string>()
    const buildings = selectBackdropBuildings(level.pieces.map((piece) => piece.kitbitzId))
    return new Map(buildings.map((building) => [building.kitbitzId, building.sourceUrl]))
  }, [level])

  useEffect(() => {
    backdropSvgUrls.forEach((sourceUrl, kitbitzId) => writeCachedBackdropUrl(kitbitzId, sourceUrl))
  }, [backdropSvgUrls])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)

      // City-kit levels batch the shared street-pavement tile into the same
      // prepare_asset_pack call as the puzzle pieces (ARCHITECTURE-STANDARDS.md
      // asset pipeline) — one round trip, cached the same way as any other asset.
      const requestedIds =
        level.kit === 'city-kit'
          ? [...level.pieces.map((piece) => piece.kitbitzId), CITY_PAVEMENT_ASSET_ID]
          : level.pieces.map((piece) => piece.kitbitzId)

      const cached: Record<string, string> = {}
      const missing: string[] = []
      for (const kitbitzId of requestedIds) {
        const hit = readCachedSVG(kitbitzId)
        if (hit) {
          cached[kitbitzId] = hit
        } else {
          missing.push(kitbitzId)
        }
      }

      if (missing.length === 0) {
        if (!cancelled) {
          setSvgs(cached)
          setIsLoading(false)
        }
        return
      }

      try {
        const fetched = await getSVGMarkup(missing)
        Object.entries(fetched).forEach(([kitbitzId, svg]) => writeCachedSVG(kitbitzId, svg))
        if (!cancelled) {
          setSvgs({ ...cached, ...fetched })
          setIsLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load puzzle assets')
          setIsLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [level, attempt])

  return { svgs, backdropSvgUrls, isLoading, error, retry }
}
