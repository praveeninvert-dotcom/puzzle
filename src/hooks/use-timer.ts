'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface UseTimerResult {
  elapsed: number
  isRunning: boolean
  formattedTime: string
  startTimer: () => void
  stopTimer: () => void
  reset: () => void
}

export function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/**
 * Tracks elapsed ms using Date.now() deltas rather than accumulating
 * setInterval ticks, so background-tab throttling doesn't cause drift.
 */
export function useTimer(): UseTimerResult {
  const [elapsed, setElapsed] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startedAtRef = useRef<number>(0)
  const accumulatedRef = useRef<number>(0)

  const startTimer = useCallback(() => {
    if (intervalRef.current !== null) return

    startedAtRef.current = Date.now()
    setIsRunning(true)
    intervalRef.current = setInterval(() => {
      setElapsed(accumulatedRef.current + (Date.now() - startedAtRef.current))
    }, 100)
  }, [])

  const stopTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
      accumulatedRef.current += Date.now() - startedAtRef.current
      setElapsed(accumulatedRef.current)
    }
    setIsRunning(false)
  }, [])

  const reset = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    accumulatedRef.current = 0
    startedAtRef.current = 0
    setElapsed(0)
    setIsRunning(false)
  }, [])

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current)
    }
  }, [])

  return { elapsed, isRunning, formattedTime: formatElapsed(elapsed), startTimer, stopTimer, reset }
}
