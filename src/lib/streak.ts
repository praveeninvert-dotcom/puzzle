export interface StreakData {
  count: number
  lastPlayedDate: string | null
  todayComplete: boolean
}

const STREAK_KEY = 'kitbitz-streak'
const MAX_COUNT = 10000
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const DEFAULT_STREAK: StreakData = { count: 0, lastPlayedDate: null, todayComplete: false }

export function getUTCDateString(date: Date = new Date()): string {
  const isoDate = date.toISOString().split('T')[0]
  if (!isoDate) {
    throw new Error('Failed to derive UTC date string')
  }
  return isoDate
}

export function getUTCYesterdayString(): string {
  const yesterday = new Date()
  yesterday.setUTCDate(yesterday.getUTCDate() - 1)
  return getUTCDateString(yesterday)
}

function isValidStreakData(value: unknown): value is StreakData {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  const countValid = typeof data.count === 'number' && data.count >= 0 && data.count <= MAX_COUNT
  const dateValid = data.lastPlayedDate === null || (typeof data.lastPlayedDate === 'string' && DATE_PATTERN.test(data.lastPlayedDate))
  const todayCompleteValid = typeof data.todayComplete === 'boolean'
  return countValid && dateValid && todayCompleteValid
}

export function getStreak(): StreakData {
  try {
    const raw = localStorage.getItem(STREAK_KEY)
    if (raw === null) return DEFAULT_STREAK

    const parsed: unknown = JSON.parse(raw)
    if (!isValidStreakData(parsed)) {
      localStorage.removeItem(STREAK_KEY)
      return DEFAULT_STREAK
    }

    return parsed
  } catch {
    return DEFAULT_STREAK
  }
}

export function setStreak(): void {
  const current = getStreak()
  const today = getUTCDateString()
  const yesterday = getUTCYesterdayString()

  let next: StreakData
  if (current.lastPlayedDate === today) {
    next = { ...current, todayComplete: true }
  } else if (current.lastPlayedDate === yesterday) {
    next = { count: current.count + 1, lastPlayedDate: today, todayComplete: true }
  } else {
    next = { count: 1, lastPlayedDate: today, todayComplete: true }
  }

  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(next))
  } catch {
    // Private mode / storage full — silently skip persistence.
  }
}
