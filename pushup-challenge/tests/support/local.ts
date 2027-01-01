import { execFileSync } from 'node:child_process'
import { createClient } from '@supabase/supabase-js'
import pg from 'pg'

/** Connection details of the local Supabase started with `npm run db:start`. */
interface Local { API_URL: string; PUBLISHABLE_KEY: string; SECRET_KEY: string; DB_URL: string; MAILPIT_URL: string }

function readStatus(): Local {
  if (process.env.LOCAL_SUPABASE) return JSON.parse(process.env.LOCAL_SUPABASE)
  const out = execFileSync('npx', ['supabase', 'status', '-o', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const status = out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)
  process.env.LOCAL_SUPABASE = status
  return JSON.parse(status)
}

export const local = readStatus()
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(local.API_URL)) throw new Error('These tests create and delete users. Refusing to run against a non-local Supabase.')

const options = { auth: { persistSession: false, autoRefreshToken: false } }
export const admin = createClient(local.API_URL, local.SECRET_KEY, options)
export const anonClient = () => createClient(local.API_URL, local.PUBLISHABLE_KEY, options)

export async function sql<T extends pg.QueryResultRow = pg.QueryResultRow>(text: string, values: unknown[] = []): Promise<T[]> {
  const client = new pg.Client(local.DB_URL)
  await client.connect()
  try {
    return (await client.query<T>(text, values)).rows
  } finally {
    await client.end()
  }
}

/** Moves the server clock. Pass null to go back to real time. */
export const setServerTime = (iso: string | null) =>
  sql(`create or replace function private.app_now() returns timestamptz language sql stable set search_path = ''
       as $f$ select ${iso ? `timestamptz '${new Date(iso).toISOString()}'` : 'now()'} $f$`)

let counter = 0
export const PASSWORD = 'correct-horse-9'

export async function createUser(name = 'u', { onboarded = true, timezone = 'UTC' } = {}) {
  const tag = `${Date.now().toString(36)}${(counter++).toString(36)}`
  const email = `${name}-${tag}@example.com`
  const { data, error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true })
  if (error) throw error
  const id = data.user.id
  const username = `${name}_${tag}`.slice(0, 20)
  await admin.from('profiles').update({ username }).eq('id', id).throwOnError()
  const client = anonClient()
  const signIn = await client.auth.signInWithPassword({ email, password: PASSWORD })
  if (signIn.error) throw signIn.error
  if (onboarded) await client.rpc('complete_onboarding', { p_timezone: timezone }).throwOnError()
  return { id, email, username, client }
}
export type TestUser = Awaited<ReturnType<typeof createUser>>

export async function befriend(a: TestUser, b: TestUser) {
  const { data: code } = await a.client.rpc('get_invite_code').throwOnError()
  await b.client.rpc('accept_invite', { p_code: code }).throwOnError()
}

/** Writes history directly, skipping the RPC. */
export const seedDays = (userId: string, days: { date: string; reps: number; rest?: boolean }[]) =>
  admin.from('daily_progress').insert(days.map((d) => ({ user_id: userId, record_date: d.date, completed_reps: d.reps, is_rest_day: d.rest ?? false }))).throwOnError()
