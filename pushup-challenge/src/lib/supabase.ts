import { createClient, type User } from '@supabase/supabase-js'
import type { Database, Tables } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** False until the project has credentials; the app then shows setup instructions instead. */
export const isConfigured = !!url && !!key && !url.includes('YOUR-PROJECT')

const AUTH_STORAGE_KEY = 'puc:auth'

export const supabase = createClient<Database>(url || 'http://localhost', key || 'missing', {
  auth: {
    storageKey: AUTH_STORAGE_KEY,
    // Email links have to work when they open in a different browser than the one that asked for
    // them. On iPhone that is the normal case: Mail opens Safari, not the Home Screen app.
    flowType: 'implicit',
  },
})

/** The signed-in user according to this device, readable without a network connection. */
export function storedUser(): User | null {
  try {
    return (JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null') as { user?: User } | null)?.user ?? null
  } catch {
    return null
  }
}

/** Which sign-in providers this Supabase project has switched on. */
export async function googleSignInEnabled(): Promise<boolean> {
  const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } })
  const settings = (await res.json()) as { external?: { google?: boolean } }
  return settings.external?.google === true
}

export type Profile = Tables<'profiles'>
export type Settings = Tables<'user_settings'>
export type Reminders = Tables<'notification_preferences'>
export type Achievement = Tables<'achievements'>

/** One row of get_leaderboard(). Generated types can't express it, but null means "kept private". */
export interface LeaderboardRow {
  user_id: string
  username: string
  avatar_path: string | null
  external_avatar_url: string | null
  background_color: string | null
  is_me: boolean
  is_visible: boolean
  shares_history: boolean
  rank: number | null
  completed_days: number | null
  total_reps: number | null
  current_streak: number | null
  today_target: number | null
  today_completed: boolean | null
  today_rest: boolean | null
  today_reps: number | null
}

export interface FriendDay {
  record_date: string
  is_completed: boolean
  is_rest_day: boolean
  completed_reps: number | null
}

/** Turns any thrown value into a sentence for the person using the app. */
export function errorMessage(error: unknown): string {
  if (isNetworkError(error)) return "You're offline. Connect to the internet and try again."
  const { message = '', code = '' } = (error ?? {}) as { message?: string; code?: string }
  const known: Record<string, string> = {
    invalid_credentials: "That email and password don't match. Check both and try again.",
    email_not_confirmed: 'Confirm your email first. We can send the link again.',
    user_already_exists: 'There is already an account with this email. Sign in instead.',
    email_exists: 'There is already an account with this email. Sign in instead.',
    weak_password: 'Choose a longer password, with at least 8 characters.',
    same_password: 'That is your current password. Choose a different one.',
    otp_expired: 'That link or code has expired or was already used. Ask for a new one.',
    email_address_not_authorized: "This site can't send email to that address yet. Try Google sign-in, or contact whoever runs the site.",
    over_email_send_rate_limit: 'Too many emails were requested. Wait a few minutes and try again.',
    over_request_rate_limit: 'Too many attempts. Wait a few minutes and try again.',
    invite_not_found: 'This invite link is no longer active. Ask your friend for a new one.',
    own_invite: 'This is your own invite. Send it to a friend.',
    '23505': 'That username is taken. Try another.',
  }
  return known[code] ?? known[message] ?? 'Something went wrong on our side. Try again in a moment.'
}

/** Fails at once when there is no connection, instead of waiting for the auth client to give up. */
export function assertOnline() {
  if (!navigator.onLine) throw new TypeError('Failed to fetch')
}

export function isNetworkError(error: unknown): boolean {
  if (!navigator.onLine) return true
  const { message = '', name = '' } = (error ?? {}) as { message?: string; name?: string }
  return name === 'AuthRetryableFetchError' || /failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(message)
}
