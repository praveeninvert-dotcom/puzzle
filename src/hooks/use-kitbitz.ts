'use client'

import { useCallback, useEffect, useState } from 'react'
import { getSVGMarkup } from '@/lib/kitbitz'
import type { Level } from '@/types/puzzle'

const SESSION_CACHE_PREFIX = 'svg:'

interface UseKitbitzResult {
  svgs: Record<string, string>
  isLoading: boolean
  error: string | null
  retry: () => void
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

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)

      const cached: Record<string, string> = {}
      const missing: string[] = []
      for (const piece of level.pieces) {
        const hit = readCachedSVG(piece.kitbitzId)
        if (hit) {
          cached[piece.kitbitzId] = hit
        } else {
          missing.push(piece.kitbitzId)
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

  return { svgs, isLoading, error, retry }
}
