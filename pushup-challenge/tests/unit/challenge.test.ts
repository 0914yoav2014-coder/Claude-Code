import { describe, expect, it } from 'vitest'
import {
  compareWithPrevious, computeMonth, computeStats, dateOfDay, dayNumber, dayStatus, evaluateAchievements,
  progressMessage, targetFor, TOTAL_REPS, type DayRecord,
} from '@/lib/challenge'
import { addDays, localToday, monthDates, WEEKDAYS, weekday } from '@/lib/dates'

const recs = (...list: [string, number, boolean?][]) =>
  new Map<string, DayRecord>(list.map(([date, reps, rest = false]) => [date, { date, reps, rest }]))
const complete = (from: number, to: number) =>
  recs(...Array.from({ length: to - from + 1 }, (_, i) => [dateOfDay(from + i), from + i] as [string, number]))

describe('daily targets', () => {
  it('asks for N push-ups on day N, for all 365 days', () => {
    let date = '2027-01-01'
    let sum = 0
    for (let n = 1; n <= 365; n++) {
      expect(targetFor(date)).toBe(n)
      expect(dateOfDay(n)).toBe(date)
      sum += targetFor(date)
      date = addDays(date, 1)
    }
    expect(date).toBe('2028-01-01')
    expect(sum).toBe(TOTAL_REPS)
    expect(TOTAL_REPS).toBe(66_795)
  })
  it('is not thrown off by daylight saving changes', () => {
    expect(dayNumber('2027-03-14')).toBe(73)
    expect(dayNumber('2027-03-15')).toBe(74)
    expect(dayNumber('2027-11-08')).toBe(312)
  })
  it('uses the local calendar date', () => {
    expect(localToday(new Date(2027, 5, 9, 23, 59))).toBe('2027-06-09')
    expect(localToday(new Date(2027, 5, 10, 0, 0))).toBe('2027-06-10')
  })
  it('names weekdays from Sunday', () => {
    expect(WEEKDAYS[0]).toBe('Sunday')
    expect(WEEKDAYS[weekday('2027-01-01')]).toBe('Friday')
  })
  it('has 365 dates across the months', () => {
    expect(Array.from({ length: 12 }, (_, m) => monthDates(m).length).reduce((a, b) => a + b)).toBe(365)
  })
})

describe('day status', () => {
  const [r] = recs(['2027-01-05', 5]).values()
  it('covers every state', () => {
    expect(dayStatus('2027-01-05', r, '2027-01-09')).toBe('completed')
    expect(dayStatus('2027-01-05', { ...r!, reps: 4 }, '2027-01-09')).toBe('incomplete')
    expect(dayStatus('2027-01-05', undefined, '2027-01-09')).toBe('incomplete')
    expect(dayStatus('2027-01-05', undefined, '2027-01-05')).toBe('today')
    expect(dayStatus('2027-01-05', undefined, '2027-01-04')).toBe('future')
    expect(dayStatus('2027-01-05', { ...r!, reps: 1, rest: true }, '2027-01-09')).toBe('rest')
  })
  it('counts a rest day as completed when the goal is reached anyway', () => {
    expect(dayStatus('2027-01-05', { ...r!, rest: true }, '2027-01-09')).toBe('completed')
  })
})

describe('streaks', () => {
  it('counts today only once it is complete, and does not break before the day ends', () => {
    const r = complete(1, 4)
    expect(computeStats(r, '2027-01-04').currentStreak).toBe(4)
    expect(computeStats(r, '2027-01-05').currentStreak).toBe(4)
    expect(computeStats(r, '2027-01-06').currentStreak).toBe(0)
    expect(computeStats(r, '2027-01-06').longestStreak).toBe(4)
  })
  it('passes through rest days without counting them', () => {
    const r = new Map([...complete(1, 3), ...recs(['2027-01-04', 0, true]), ...complete(5, 6)])
    const s = computeStats(r, '2027-01-06')
    expect(s).toMatchObject({ currentStreak: 5, longestStreak: 5, completedDays: 5, restDays: 1, incompleteDays: 0, totalReps: 17 })
  })
  it('handles the days around the challenge', () => {
    expect(computeStats(new Map(), '2026-12-31')).toMatchObject({ startedDays: 0, currentStreak: 0 })
    expect(computeStats(complete(1, 365), '2028-03-01')).toMatchObject({ startedDays: 365, currentStreak: 365, completedDays: 365, totalReps: 66_795 })
  })
  it('does not carry a missed day into the next target', () => {
    const r = recs(['2027-01-10', 3], ['2027-01-11', 11])
    expect(dayStatus('2027-01-11', r.get('2027-01-11'), '2027-01-11')).toBe('completed')
  })
})

describe('months', () => {
  it('leaves rest days and an unfinished today out of the completion rate', () => {
    const r = new Map([...complete(1, 3), ...recs(['2027-01-04', 0, true])])
    const m = computeMonth(r, 0, '2027-01-06')
    expect(m).toMatchObject({ completedDays: 3, restDays: 1, incompleteDays: 1, countedDays: 4, completionRate: 0.75, state: 'current', targetReps: 11 })
    expect(computeMonth(r, 1, '2027-01-06')).toMatchObject({ completionRate: null, state: 'future' })
  })
  it('compares a running month with the same stretch of the previous one', () => {
    const r = complete(1, 41)
    const c = compareWithPrevious(r, 1, '2027-02-10')!
    expect(c).toMatchObject({ days: 10, partial: true })
    expect(c.previous.reps).toBe(55)
    expect(c.current.reps).toBe((32 + 41) * 5)
    expect(compareWithPrevious(r, 1, '2027-04-01')!.previous.reps).toBe(496)
    expect(compareWithPrevious(r, 0, '2027-02-10')).toBeNull()
    expect(compareWithPrevious(r, 4, '2027-02-10')).toBeNull()
  })
})

describe('achievements', () => {
  const rules = [
    { id: 'first', metric: 'completed_days', threshold: 1 },
    { id: 'r100', metric: 'total_reps', threshold: 100 },
    { id: 's7', metric: 'streak', threshold: 7 },
    { id: 'all', metric: 'closed_days', threshold: 365 },
  ] as const
  it('unlocks on the day the threshold was reached', () => {
    const a = evaluateAchievements(rules, complete(1, 20), '2027-01-20')
    expect(a.get('first')!.unlockedOn).toBe('2027-01-01')
    expect(a.get('s7')!.unlockedOn).toBe('2027-01-07')
    expect(a.get('r100')!.unlockedOn).toBe('2027-01-14') // 1 + … + 14 = 105
    expect(a.get('all')).toEqual({ value: 20, unlockedOn: null })
  })
  it('finishes the challenge with rest days included', () => {
    const r = new Map([...complete(1, 365), ...recs(['2027-08-01', 0, true])])
    expect(evaluateAchievements(rules, r, '2027-12-31').get('all')!.unlockedOn).toBe('2027-12-31')
  })
})

describe('messages', () => {
  it.each([
    [0, 40, "Let's get started!"],
    [5, 40, "You're making progress!"],
    [20, 40, "You're halfway there!"],
    [30, 40, 'Only 10 more to go!'],
    [39, 40, 'Only 1 more to go!'],
    [160, 200, 'Almost there. Keep going!'],
    [8, 10, 'Almost there. Keep going!'],
    [40, 40, 'Goal completed!'],
    [0, 1, "Let's get started!"],
  ])('%i of %i → %s', (reps, target, text) => expect(progressMessage(reps, target)).toBe(text))
})
