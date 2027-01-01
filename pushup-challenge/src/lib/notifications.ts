import { dayStatus, inChallenge, targetFor, type Records } from './challenge'
import { localToday, weekday } from './dates'
import { isIOS, isStandalone } from './platform'
import { supabase, type Reminders } from './supabase'

const VAPID_KEY = (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined) || ''

export type PushState =
  | 'unsupported'
  /** iPhone and iPad only allow notifications for apps on the Home Screen. */
  | 'needs-install'
  | 'denied'
  | 'off'
  /** Permission granted, but this build has no push key: reminders only appear while the app is open. */
  | 'local-only'
  | 'on'

const registration = async () => ('serviceWorker' in navigator ? ((await navigator.serviceWorker.getRegistration()) ?? null) : null)

export async function getPushState(): Promise<PushState> {
  if (isIOS && !isStandalone()) return 'needs-install'
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported'
  if (Notification.permission === 'denied') return 'denied'
  if (Notification.permission !== 'granted') return 'off'
  if (!VAPID_KEY || !('PushManager' in window)) return 'local-only'
  return (await (await registration())?.pushManager.getSubscription()) ? 'on' : 'off'
}

const decodeKey = (base64url: string) =>
  Uint8Array.from(atob(base64url.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

/** Must be called from a tap: browsers ignore permission requests that aren't. */
export async function enableNotifications(): Promise<PushState> {
  const state = await getPushState()
  if (state === 'unsupported' || state === 'needs-install' || state === 'denied' || state === 'on') return state
  if ((await Notification.requestPermission()) !== 'granted') return getPushState()
  if (!VAPID_KEY || !('PushManager' in window)) return 'local-only'
  const reg = await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription())
    ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(VAPID_KEY) }))
  await saveSubscription(sub)
  return 'on'
}

async function saveSubscription(sub: PushSubscription) {
  const { keys } = sub.toJSON()
  await supabase.rpc('save_push_subscription', { p_endpoint: sub.endpoint, p_p256dh: keys!.p256dh!, p_auth: keys!.auth! }).throwOnError()
}

/** Push services can replace a subscription at any time, so store the current one on every start. */
export async function renewSubscription() {
  const sub = await (await registration())?.pushManager?.getSubscription()
  if (sub) await saveSubscription(sub)
}

export async function disablePushOnThisDevice() {
  const sub = await (await registration())?.pushManager?.getSubscription()
  if (!sub) return
  await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
  await sub.unsubscribe()
}

export const reminderText = (target: number, completed: number) =>
  completed > 0
    ? { title: `${target - completed} push-ups to go`, body: `You've done ${completed} of ${target} today. Finish it off.` }
    : { title: `Today's goal: ${target} push-up${target === 1 ? '' : 's'}`, body: `Day ${target} is waiting for you.` }

/**
 * Reminders while the app is open, for devices without a push subscription.
 * Returns the next time one is due today, or null.
 */
export function nextLocalReminder(prefs: Reminders, now = new Date()): { at: Date; slot: 'main' | 'extra' } | null {
  if (!prefs.enabled) return null
  const slots = [
    { slot: 'main' as const, time: (prefs.weekly_times as (string | null)[])[weekday(localToday(now))] },
    { slot: 'extra' as const, time: prefs.extra_enabled ? prefs.extra_time : null },
  ]
  return slots
    .filter((s) => s.time)
    .map(({ slot, time }) => {
      const [h, m] = time!.split(':').map(Number)
      return { slot, at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m) }
    })
    .filter((s) => s.at > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())[0] ?? null
}

export async function showLocalReminder(records: Records, slot: string) {
  const today = localToday()
  if (!inChallenge(today) || dayStatus(today, records.get(today), today) !== 'today') return
  const { title, body } = reminderText(targetFor(today), records.get(today)?.reps ?? 0)
  await (await registration())?.showNotification(title, { body, tag: `reminder-${today}-${slot}`, icon: '/icons/icon-192.png', data: { url: '/' } })
}
