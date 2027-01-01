import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { computeStats, dateOfDay, dayNumber, evaluateAchievements, type AchievementRule, type DayRecord } from '@/lib/challenge'
import { createUser, seedDays, setServerTime, sql } from '../support/local'

// Small seeded generator so a failure can be reproduced.
const random = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 2 ** 32
}

/** The app computes statistics on the device; leaderboards and achievements are computed in SQL. They must agree. */
describe('device and database agree', () => {
  let rules: AchievementRule[]
  beforeAll(async () => { rules = await sql<AchievementRule & Record<string, unknown>>('select id, metric, threshold from public.achievements') })
  afterAll(() => setServerTime(null))

  it.each([
    { seed: 1, until: 45, skill: 0.8 }, { seed: 2, until: 120, skill: 0.97 }, { seed: 3, until: 365, skill: 0.5 },
    { seed: 4, until: 200, skill: 1 }, { seed: 5, until: 365, skill: 1 }, { seed: 6, until: 1, skill: 1 }, { seed: 7, until: 31, skill: 0.6 },
  ])('seed $seed, day $until', async ({ seed, until, skill }) => {
    const rnd = random(seed)
    const today = dateOfDay(until)
    const records = new Map<string, DayRecord>()
    for (let day = 1; day <= until; day++) {
      const date = dateOfDay(day)
      const roll = rnd()
      const done = rnd() < skill
      if (day === until && roll < 0.5) continue // today often has no record yet
      if (roll < 0.06) records.set(date, { date, reps: done ? 0 : Math.floor(day / 2), rest: true })
      else if (roll < 0.97 || skill === 1) records.set(date, { date, reps: done ? day + Math.floor(rnd() * 5) : Math.floor(rnd() * day), rest: false })
    }
    const user = await createUser('parity')
    if (records.size) await seedDays(user.id, [...records.values()])
    await setServerTime(`${today}T12:00:00Z`)

    const stats = computeStats(records, today)
    const { data: board } = await user.client.rpc('get_leaderboard').throwOnError()
    expect(board).toHaveLength(1)
    expect(board[0]).toMatchObject({
      completed_days: stats.completedDays, total_reps: stats.totalReps, current_streak: stats.currentStreak,
      today_target: dayNumber(today), today_reps: records.get(today)?.reps ?? 0, rank: 1,
    })

    const { data: unlocked } = await user.client.from('user_achievements').select('achievement_id, unlocked_on').throwOnError()
    const expected = [...evaluateAchievements(rules, records, today)].filter(([, s]) => s.unlockedOn).map(([id, s]) => [id, s.unlockedOn])
    expect(Object.fromEntries(unlocked!.map((u) => [u.achievement_id, u.unlocked_on]))).toEqual(Object.fromEntries(expected))
  })
})
