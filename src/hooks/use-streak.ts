'use client'

import { useCallback, useEffect, useState } from 'react'
import { getStreak, setStreak, DEFAULT_STREAK, type StreakData } from '@/lib/streak'

interface UseStreakReturn {
  streak: number
  todayComplete: boolean
  lastPlayedDate: string | null
  recordCompletion: () => void
}

export function useStreak(): UseStreakReturn {
  // Starts at DEFAULT_STREAK (matching what SSR renders, since localStorage
  // doesn't exist server-side) and syncs the real value post-mount — reading
  // localStorage in the initializer would make the client's first render
  // diverge from the server-rendered HTML and trigger a hydration mismatch.
  const [data, setData] = useState<StreakData>(DEFAULT_STREAK)

  useEffect(() => {
    setData(getStreak())
  }, [])

  const recordCompletion = useCallback(() => {
    setStreak()
    setData(getStreak())
  }, [])

  return {
    streak: data.count,
    todayComplete: data.todayComplete,
    lastPlayedDate: data.lastPlayedDate,
    recordCompletion,
  }
}
