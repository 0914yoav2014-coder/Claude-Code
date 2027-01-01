import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { dateOfDay } from '@/lib/challenge'
import { admin, anonClient, befriend, createUser, seedDays, setServerTime, sql, type TestUser } from '../support/local'

const NOW = '2027-02-10T12:00:00Z'

/** `ago` is how many minutes before sending the edit was made. */
interface SaveArgs { date: string; reps: number; rest?: boolean; base?: number; ago?: number }
const save = (u: TestUser, { date, reps, rest = false, base = 0, ago = 0 }: SaveArgs) =>
  u.client.rpc('save_daily_progress', { p_date: date, p_reps: reps, p_is_rest_day: rest, p_base_version: base, p_age_seconds: ago * 60 })

beforeEach(() => setServerTime(NOW))
afterAll(() => setServerTime(null))

describe('saving progress', () => {
  let u: TestUser
  beforeEach(async () => { u = await createUser('save') })

  it('creates, edits, and computes target and completion', async () => {
    const first = await save(u, { date: '2027-02-10', reps: 20 })
    expect(first.data).toMatchObject({ applied: true, record: { target_reps: 41, is_completed: false, version: 1 } })
    const second = await save(u, { date: '2027-02-10', reps: 41, base: 1 })
    expect(second.data).toMatchObject({ applied: true, record: { is_completed: true, version: 2 } })
    expect(await sql('select 1 from public.daily_progress where user_id = $1', [u.id])).toHaveLength(1)
  })
  it('rejects future dates, dates outside 2027, and impossible numbers', async () => {
    expect((await save(u, { date: '2027-02-12', reps: 1 })).error?.message).toBe('future_date')
    expect((await save(u, { date: '2027-02-11', reps: 1 })).error).toBeNull() // already tomorrow in UTC+14
    expect((await save(u, { date: '2026-12-31', reps: 1 })).error?.code).toBe('23514')
    expect((await save(u, { date: '2027-02-10', reps: -1 })).error?.code).toBe('23514')
    expect((await save(u, { date: '2027-02-10', reps: 5001 })).error?.code).toBe('23514')
  })
  it('does not let an outdated offline edit replace newer data', async () => {
    await save(u, { date: '2027-02-10', reps: 30, ago: 5 }) // phone, online
    const stale = await save(u, { date: '2027-02-10', reps: 10, ago: 60 }) // tablet, offline an hour ago
    expect(stale.data).toMatchObject({ applied: false, record: { completed_reps: 30 } })
  })
  it('accepts an offline edit that is newer than the server record', async () => {
    await save(u, { date: '2027-02-10', reps: 30, ago: 60 })
    const fresh = await save(u, { date: '2027-02-10', reps: 35, ago: 5 })
    expect(fresh.data).toMatchObject({ applied: true, record: { completed_reps: 35, version: 2 } })
  })
  it('treats an edit from the future as made now', async () => {
    await save(u, { date: '2027-02-10', reps: 30, ago: -60 * 24 * 90 })
    await setServerTime('2027-02-10T12:05:00Z')
    expect((await save(u, { date: '2027-02-10', reps: 31, ago: 1 })).data).toMatchObject({ applied: true })
  })
  it('keeps one record when two devices save the same new day at once', async () => {
    const results = await Promise.all([11, 12, 13, 14].map((reps) => save(u, { date: '2027-02-09', reps })))
    expect(results.every((r) => !r.error)).toBe(true)
    expect(await sql('select 1 from public.daily_progress where user_id = $1', [u.id])).toHaveLength(1)
  })
  it('resets everything and drops edits made before the reset', async () => {
    await save(u, { date: '2027-02-09', reps: 40, ago: 30 })
    await u.client.rpc('reset_challenge').throwOnError()
    expect((await u.client.from('daily_progress').select()).data).toEqual([])
    expect((await u.client.from('user_achievements').select()).data).toEqual([])
    expect((await save(u, { date: '2027-02-08', reps: 5, ago: 20 })).data).toEqual({ applied: false, record: null })
    expect((await save(u, { date: '2027-02-09', reps: 5, base: 1, ago: 20 })).data).toEqual({ applied: false, record: null })
    await setServerTime('2027-02-10T12:10:00Z')
    expect((await save(u, { date: '2027-02-09', reps: 5 })).data).toMatchObject({ applied: true })
  })
  it('takes an achievement back when the number behind it was a typo', async () => {
    await save(u, { date: '2027-02-10', reps: 1000 })
    const ids = async () => (await u.client.from('user_achievements').select('achievement_id')).data!.map((a) => a.achievement_id).sort()
    expect(await ids()).toEqual(['club-100', 'club-1000', 'club-500', 'first-step'])
    await save(u, { date: '2027-02-10', reps: 10, base: 1 })
    expect(await ids()).toEqual([])
  })
})

describe('row level security', () => {
  let a: TestUser, b: TestUser
  beforeAll(async () => {
    await setServerTime(NOW)
    a = await createUser('rlsa'); b = await createUser('rlsb')
    await save(a, { date: '2027-02-10', reps: 41 })
  })
  const tables = ['profiles', 'user_settings', 'challenge_members', 'daily_progress', 'friendships', 'friend_invites', 'reactions',
    'achievements', 'user_achievements', 'notification_preferences', 'push_subscriptions', 'reminder_log', 'challenges']

  it('protects every public table', async () => {
    const rows = await sql<{ relname: string }>(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)
    expect(rows).toEqual([])
    const all = await sql<{ relname: string }>(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'`)
    expect(all.map((r) => r.relname).sort()).toEqual([...tables].sort())
  })
  it('shows nothing to signed-out visitors', async () => {
    for (const t of tables) expect((await anonClient().from(t).select()).error?.code, t).toBe('42501')
    for (const fn of ['get_leaderboard', 'get_invite_code', 'claim_due_reminders']) expect((await anonClient().rpc(fn)).error, fn).not.toBeNull()
  })
  it("hides a stranger's data", async () => {
    for (const t of ['user_settings', 'daily_progress', 'user_achievements', 'notification_preferences', 'challenge_members'])
      expect((await b.client.from(t).select().eq('user_id', a.id)).data, t).toEqual([])
    expect((await b.client.from('profiles').select().eq('id', a.id)).data).toEqual([])
    expect((await b.client.rpc('get_friend_progress', { p_friend: a.id })).data).toEqual([])
    expect((await b.client.rpc('get_leaderboard')).data).toHaveLength(1)
  })
  it('blocks writes around the RPCs', async () => {
    const denied = async (q: PromiseLike<{ error: { code: string } | null }>) => expect((await q).error?.code).toBe('42501')
    await denied(b.client.from('daily_progress').insert({ user_id: b.id, record_date: '2027-01-01', completed_reps: 1 }))
    await denied(b.client.from('daily_progress').update({ completed_reps: 9 }).eq('user_id', b.id))
    await denied(b.client.from('user_achievements').insert({ user_id: b.id, achievement_id: 'challenge-completed', unlocked_on: '2027-01-01' }))
    await denied(b.client.from('friendships').insert({ user_a: a.id, user_b: b.id }))
    await denied(b.client.from('profiles').update({ onboarded_at: null }).eq('id', b.id))
    await denied(b.client.rpc('claim_due_reminders'))
    await denied(b.client.from('reactions').insert({ sender_id: b.id, recipient_id: a.id, kind: 'great_job' }))
    expect((await b.client.from('profiles').update({ background_color: '#000000' }).eq('id', a.id).select()).data).toEqual([])
  })
  it('only accepts safe profile pictures and real push services', async () => {
    expect((await b.client.from('profiles').update({ avatar_path: `${a.id}/x.jpg` }).eq('id', b.id)).error?.code).toBe('23514')
    expect((await b.client.from('profiles').update({ external_avatar_url: 'https://evil.example/x.png' }).eq('id', b.id)).error?.code).toBe('23514')
    const sub = (e: string) => b.client.rpc('save_push_subscription', { p_endpoint: e, p_p256dh: 'k', p_auth: 'a' })
    expect((await sub('https://169.254.169.254/latest')).error?.code).toBe('23514')
    expect((await sub('https://fcm.googleapis.com.evil.example/x')).error?.code).toBe('23514')
    expect((await sub('https://web.push.apple.com/abc')).error).toBeNull()
  })
  it('keeps avatar files in their owner’s folder', async () => {
    const file = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' })
    expect((await b.client.storage.from('avatars').upload(`${a.id}/x.jpg`, file)).error).not.toBeNull()
    expect((await b.client.storage.from('avatars').upload(`${b.id}/x.jpg`, file)).error).toBeNull()
    expect((await a.client.storage.from('avatars').remove([`${b.id}/x.jpg`])).data).toEqual([])
    expect((await b.client.storage.from('avatars').remove([`${b.id}/x.jpg`])).data).toHaveLength(1)
  })
})

describe('accounts', () => {
  it('enforces unique, well-formed usernames', async () => {
    const a = await createUser('name'); const b = await createUser('name')
    expect((await b.client.rpc('is_username_available', { p_username: a.username.toUpperCase() })).data).toBe(false)
    expect((await b.client.from('profiles').update({ username: a.username }).eq('id', b.id)).error?.code).toBe('23505')
    for (const bad of ['ab', 'Has Space', 'UPPER', 'x'.repeat(21), '<b>hi'])
      expect((await b.client.from('profiles').update({ username: bad }).eq('id', b.id)).error?.code, bad).toBe('23514')
  })
  it('ignores unknown time zones', async () => {
    const a = await createUser('tz', { timezone: 'Asia/Jerusalem' })
    await a.client.from('user_settings').update({ timezone: 'Mars/Base' }).eq('user_id', a.id).throwOnError()
    expect((await a.client.from('user_settings').select('timezone').single()).data).toEqual({ timezone: 'Asia/Jerusalem' })
  })
  it('deletes an account with everything in it', async () => {
    const a = await createUser('gone'); const b = await createUser('stay')
    await befriend(a, b)
    await save(a, { date: '2027-02-10', reps: 41 })
    await a.client.rpc('delete_account').throwOnError()
    expect((await admin.auth.admin.getUserById(a.id)).data.user).toBeNull()
    expect(await sql('select 1 from public.daily_progress where user_id = $1', [a.id])).toEqual([])
    expect((await b.client.rpc('get_leaderboard')).data).toHaveLength(1)
  })
})

describe('friends', () => {
  let a: TestUser, b: TestUser, c: TestUser
  beforeEach(async () => {
    a = await createUser('ann'); b = await createUser('bob'); c = await createUser('cat')
    await seedDays(a.id, Array.from({ length: 41 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i + 1 })))
    await seedDays(b.id, Array.from({ length: 10 }, (_, i) => ({ date: dateOfDay(i + 31), reps: i + 31 })))
  })
  const boardOf = async (u: TestUser) => (await u.client.rpc('get_leaderboard').throwOnError()).data as Record<string, unknown>[]

  it('invites by link, without needing an account to see who is asking', async () => {
    const { data: code } = await a.client.rpc('get_invite_code')
    expect(code).toMatch(/^[0-9A-Z]{10}$/)
    expect((await a.client.rpc('get_invite_code')).data).toBe(code)
    expect((await anonClient().rpc('lookup_invite', { p_code: code.toLowerCase() })).data).toMatchObject([{ username: a.username, is_self: false, already_friends: false }])
    expect((await anonClient().rpc('lookup_invite', { p_code: 'NOPE' })).data).toEqual([])
    expect((await a.client.rpc('accept_invite', { p_code: code })).error?.message).toBe('own_invite')
    expect((await b.client.rpc('accept_invite', { p_code: code })).data).toBe(a.username)
    expect((await b.client.rpc('accept_invite', { p_code: code })).data).toBe(a.username) // again: harmless
    expect((await b.client.rpc('accept_invite', { p_code: 'ZZZZZZZZZZ' })).error?.message).toBe('invite_not_found')
    const { data: renewed } = await a.client.rpc('renew_invite_code')
    expect(renewed).not.toBe(code)
    expect((await c.client.rpc('accept_invite', { p_code: code })).error?.message).toBe('invite_not_found')
  })
  it('ranks by completed days, with ties sharing a rank, and never includes strangers', async () => {
    await befriend(a, b)
    expect(await boardOf(b)).toMatchObject([
      { user_id: a.id, rank: 1, completed_days: 41, total_reps: 861, current_streak: 41, today_completed: true, today_reps: 41 },
      { user_id: b.id, rank: 2, completed_days: 10, current_streak: 10, today_completed: false, today_reps: 0, is_me: true },
    ])
    expect(await boardOf(c)).toHaveLength(1)
    await befriend(b, c)
    await seedDays(c.id, Array.from({ length: 10 }, (_, i) => ({ date: dateOfDay(i + 1), reps: i + 1 })))
    expect((await boardOf(b)).map((r) => r.rank)).toEqual([1, 2, 2])
  })
  it('applies each privacy setting', async () => {
    await befriend(a, b)
    const set = (patch: object) => a.client.from('user_settings').update(patch).eq('user_id', a.id).throwOnError()
    const seen = async () => (await boardOf(b)).find((r) => r.user_id === a.id)!
    const history = async () => (await b.client.rpc('get_friend_progress', { p_friend: a.id })).data as Record<string, unknown>[]

    expect(await history()).toHaveLength(41)
    await set({ share_reps: false })
    expect(await seen()).toMatchObject({ total_reps: null, today_reps: null, today_completed: true, completed_days: 41 })
    expect((await history())[0]).toEqual({ record_date: '2027-01-01', is_completed: true, is_rest_day: false, completed_reps: null })
    await set({ share_reps: true, share_today_status: false })
    expect(await seen()).toMatchObject({ today_completed: null, today_rest: null, today_reps: null, completed_days: 40, total_reps: 820, current_streak: 40 })
    expect(await history()).toHaveLength(40)
    await set({ share_history: false })
    expect(await seen()).toMatchObject({ shares_history: false })
    expect(await history()).toEqual([])
    await set({ show_on_leaderboard: false })
    expect(await seen()).toMatchObject({ is_visible: false, rank: null, completed_days: null, total_reps: null, current_streak: null })
    expect((await boardOf(a)).find((r) => r.user_id === a.id)).toMatchObject({ is_visible: true, completed_days: 41, today_reps: 41 })
  })
  it('sends each reaction once a day, and only the recipient can mark it seen', async () => {
    await befriend(a, b)
    const react = () => a.client.from('reactions').insert({ sender_id: a.id, recipient_id: b.id, kind: 'great_job' })
    expect((await react()).error).toBeNull()
    expect((await react()).error?.code).toBe('23505')
    expect((await a.client.from('reactions').insert({ sender_id: b.id, recipient_id: a.id, kind: 'great_job' })).error?.code).toBe('42501')
    expect((await a.client.from('reactions').update({ seen_at: NOW }).eq('recipient_id', b.id).select()).data).toEqual([])
    expect((await b.client.from('reactions').update({ seen_at: NOW }).eq('recipient_id', b.id).select()).data).toHaveLength(1)
    expect((await c.client.from('reactions').select()).data).toEqual([])
  })
  it('removes a friend for both sides and retires the old link', async () => {
    await befriend(a, b)
    const { data: code } = await a.client.rpc('get_invite_code')
    await a.client.rpc('remove_friend', { p_friend: b.id }).throwOnError()
    expect(await boardOf(a)).toHaveLength(1)
    expect(await boardOf(b)).toHaveLength(1)
    expect((await b.client.rpc('accept_invite', { p_code: code })).error?.message).toBe('invite_not_found')
  })
})

describe('reminders', () => {
  const claim = async () => (await admin.rpc('claim_due_reminders').throwOnError()).data as { slot: string; endpoint: string; target: number; completed: number }[]
  it('sends at the local time of each weekday, once, and skips finished days', async () => {
    await sql('delete from public.push_subscriptions')
    const u = await createUser('remind', { timezone: 'Asia/Jerusalem' }) // UTC+2 in winter
    // 2027-02-10 is a Wednesday.
    const times = ['10:00', '10:00', '10:00', '18:30', null, '10:00', '10:00']
    await u.client.from('notification_preferences').update({ enabled: true, weekly_times: times, extra_enabled: true, extra_time: '21:00' }).eq('user_id', u.id).throwOnError()
    await u.client.rpc('save_push_subscription', { p_endpoint: 'https://web.push.apple.com/r', p_p256dh: 'k', p_auth: 'a' }).throwOnError()
    const at = async (iso: string) => { await setServerTime(iso); return claim() }

    expect(await at('2027-02-10T16:29:00Z')).toEqual([])
    expect(await at('2027-02-10T16:30:00Z')).toMatchObject([{ slot: 'main', target: 41, completed: 0 }])
    expect(await at('2027-02-10T16:31:00Z')).toEqual([])
    await save(u, { date: '2027-02-10', reps: 12 })
    expect(await at('2027-02-10T19:00:00Z')).toMatchObject([{ slot: 'extra', target: 41, completed: 12 }])
    expect(await at('2027-02-11T16:30:00Z')).toEqual([]) // Thursday is off
    expect(await at('2027-02-12T08:00:00Z')).toMatchObject([{ slot: 'main', target: 43 }])
    await setServerTime('2027-02-13T07:00:00Z')
    await save(u, { date: '2027-02-13', reps: 44 })
    expect(await at('2027-02-13T08:00:00Z')).toEqual([]) // done already
    await setServerTime('2027-02-14T07:00:00Z')
    await save(u, { date: '2027-02-14', reps: 0, rest: true })
    expect(await at('2027-02-14T08:00:00Z')).toEqual([]) // rest day
    await u.client.from('notification_preferences').update({ enabled: false }).eq('user_id', u.id).throwOnError()
    expect(await at('2027-02-15T08:00:00Z')).toEqual([])
  })
})
