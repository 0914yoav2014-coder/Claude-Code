import { queryClient } from './queries'
import { disablePushOnThisDevice } from '@/lib/notifications'
import { supabase } from '@/lib/supabase'

/** Leaves nothing behind for the next person on this device except unsent edits, which stay keyed to their owner. */
export function forgetLocalData(userId: string) {
  localStorage.removeItem(`puc:${userId}:server`)
  localStorage.removeItem('puc:cache')
  queryClient.clear()
}

export async function signOut(userId: string) {
  // Otherwise this device would keep getting reminders for an account that is no longer signed in.
  await disablePushOnThisDevice().catch(() => {})
  await supabase.auth.signOut({ scope: 'local' })
  forgetLocalData(userId)
}
