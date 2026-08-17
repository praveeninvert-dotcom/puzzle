'use client'

import { useCallback, useState } from 'react'
import { getStreak, setStreak, type StreakData } from '@/lib/streak'

interface UseStreakReturn {
  streak: number
  todayComplete: boolean
  lastPlayedDate: string | null
  recordCompletion: () => void
}

export function useStreak(): UseStreakReturn {
  const [data, setData] = useState<StreakData>(() => getStreak())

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
