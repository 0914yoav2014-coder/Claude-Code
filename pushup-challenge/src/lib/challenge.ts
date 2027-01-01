import { addDays, daysBetween, monthDates, type ISODate } from './dates'

/**
 * The rules of the challenge. Pure functions, no I/O.
 *
 * - Day N asks for N push-ups. Nothing carries over from a missed day.
 * - A day is complete when its recorded push-ups reach the target.
 * - A completed day extends the streak. A rest day neither extends nor breaks it.
 * - Today does not break the streak until it is over.
 *
 * `private.daily_metrics` in the database implements the same rules for
 * leaderboards and achievements; tests/integration/parity.test.ts compares them.
 */
export const CHALLENGE_START: ISODate = '2027-01-01'
export const CHALLENGE_END: ISODate = '2027-12-31'
export const TOTAL_DAYS = 365
/** 1 + 2 + … + 365 */
export const TOTAL_REPS = (TOTAL_DAYS * (TOTAL_DAYS + 1)) / 2
export const MAX_REPS = 5000

export interface DayRecord {
  date: ISODate
  reps: number
  rest: boolean
}
export type Records = ReadonlyMap<ISODate, DayRecord>

export const dayNumber = (date: ISODate): number => daysBetween(CHALLENGE_START, date) + 1
export const targetFor = dayNumber
export const dateOfDay = (day: number): ISODate => addDays(CHALLENGE_START, day - 1)
export const inChallenge = (date: ISODate): boolean => date >= CHALLENGE_START && date <= CHALLENGE_END

export type DayStatus = 'completed' | 'rest' | 'incomplete' | 'today' | 'future'

export const isCompleted = (r: DayRecord | undefined): boolean => !!r && r.reps >= targetFor(r.date)

/** `today` is a day still in progress. Reaching the target wins over a rest mark. */
export function dayStatus(date: ISODate, record: DayRecord | undefined, today: ISODate): DayStatus {
  if (isCompleted(record)) return 'completed'
  if (record?.rest) return 'rest'
  if (date > today) return 'future'
  return date === today ? 'today' : 'incomplete'
}

/** The last challenge day that has started, or null before January 1. */
export function lastStartedDay(today: ISODate): ISODate | null {
  if (today < CHALLENGE_START) return null
  return today > CHALLENGE_END ? CHALLENGE_END : today
}

export interface Stats {
  totalReps: number
  completedDays: number
  restDays: number
  incompleteDays: number
  /** Challenge days that have started, today included. */
  startedDays: number
  currentStreak: number
  longestStreak: number
}

export function computeStats(records: Records, today: ISODate): Stats {
  const stats: Stats = { totalReps: 0, completedDays: 0, restDays: 0, incompleteDays: 0, startedDays: 0, currentStreak: 0, longestStreak: 0 }
  const last = lastStartedDay(today)
  if (!last) return stats
  stats.startedDays = dayNumber(last)
  let streak = 0
  for (let day = 1; day <= stats.startedDays; day++) {
    const date = dateOfDay(day)
    const record = records.get(date)
    stats.totalReps += record?.reps ?? 0
    switch (dayStatus(date, record, today)) {
      case 'completed':
        stats.completedDays++
        streak++
        stats.longestStreak = Math.max(stats.longestStreak, streak)
        break
      case 'rest':
        stats.restDays++
        break
      case 'incomplete':
        stats.incompleteDays++
        streak = 0
        break
    }
  }
  stats.currentStreak = streak
  return stats
}

export interface MonthStats {
  month: number
  reps: number
  /** Push-ups asked for on the days that count so far. */
  targetReps: number
  completedDays: number
  restDays: number
  incompleteDays: number
  /** Days that count so far: past days, plus today once it is completed. Rest days are left out. */
  countedDays: number
  /** completedDays / countedDays, or null when nothing counts yet. */
  completionRate: number | null
  state: 'past' | 'current' | 'future'
}

export function computeMonth(records: Records, month: number, today: ISODate, throughDay = 31): MonthStats {
  const dates = monthDates(month)
  const state = today > dates[dates.length - 1]! ? 'past' : today < dates[0]! ? 'future' : 'current'
  const m: MonthStats = { month, reps: 0, targetReps: 0, completedDays: 0, restDays: 0, incompleteDays: 0, countedDays: 0, completionRate: null, state }
  for (const date of dates.slice(0, throughDay)) {
    const record = records.get(date)
    m.reps += record?.reps ?? 0
    const status = dayStatus(date, record, today)
    if (status === 'completed') m.completedDays++
    else if (status === 'rest') m.restDays++
    else if (status === 'incomplete') m.incompleteDays++
    if (status === 'completed' || status === 'incomplete') m.targetReps += targetFor(date)
  }
  m.countedDays = m.completedDays + m.incompleteDays
  m.completionRate = m.countedDays ? m.completedDays / m.countedDays : null
  return m
}

export const computeMonths = (records: Records, today: ISODate): MonthStats[] =>
  Array.from({ length: 12 }, (_, month) => computeMonth(records, month, today))

export interface MonthComparison {
  current: MonthStats
  previous: MonthStats
  /** Number of days compared. A month in progress is compared with the same stretch of the previous one. */
  days: number
  partial: boolean
}

export function compareWithPrevious(records: Records, month: number, today: ISODate): MonthComparison | null {
  if (month === 0) return null
  const current = computeMonth(records, month, today)
  if (current.state === 'future') return null
  const partial = current.state === 'current'
  const days = partial ? Number(today.slice(8)) : monthDates(month).length
  return { current, previous: computeMonth(records, month - 1, today, partial ? days : 31), days, partial }
}

// ------------------------------------------------------------- achievements

export type AchievementMetric = 'completed_days' | 'total_reps' | 'streak' | 'closed_days'
export interface AchievementRule {
  id: string
  metric: AchievementMetric
  threshold: number
}
export interface AchievementState {
  /** Best value reached so far. */
  value: number
  unlockedOn: ISODate | null
}

/** Streaks use the best streak so far, so an unlocked achievement never goes back to locked progress. */
export function evaluateAchievements(rules: readonly AchievementRule[], records: Records, today: ISODate): Map<string, AchievementState> {
  const result = new Map(rules.map((r) => [r.id, { value: 0, unlockedOn: null } as AchievementState]))
  const totals: Record<AchievementMetric, number> = { completed_days: 0, total_reps: 0, streak: 0, closed_days: 0 }
  const last = lastStartedDay(today)
  for (let day = 1; last && day <= dayNumber(last); day++) {
    const date = dateOfDay(day)
    const record = records.get(date)
    const status = dayStatus(date, record, today)
    totals.total_reps += record?.reps ?? 0
    if (status === 'completed') {
      totals.completed_days++
      totals.streak++
    } else if (status === 'incomplete') totals.streak = 0
    if (status === 'completed' || status === 'rest') totals.closed_days++
    for (const rule of rules) {
      const state = result.get(rule.id)!
      state.value = Math.max(state.value, totals[rule.metric])
      if (!state.unlockedOn && totals[rule.metric] >= rule.threshold) state.unlockedOn = date
    }
  }
  return result
}

// ----------------------------------------------------------------- messages

export function progressMessage(reps: number, target: number): string {
  const left = target - reps
  if (left <= 0) return 'Goal completed!'
  if (reps === 0) return "Let's get started!"
  if (left <= 10 && target > 20) return `Only ${left} more to go!`
  if (reps / target >= 0.75) return 'Almost there. Keep going!'
  if (reps / target >= 0.5) return "You're halfway there!"
  return "You're making progress!"
}
