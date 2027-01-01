// Sends due reminders as Web Push messages. Called once a minute by pg_cron
// (supabase/snippets/schedule_reminders.sql). All decisions about who is due are made in the
// database by claim_due_reminders(), which also guarantees that nothing is sent twice.
import { createClient } from '@supabase/supabase-js'
import webpush from 'web-push'

const env = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing secret: ${name}`)
  return value
}

interface Due {
  subscription_id: string
  endpoint: string
  p256dh: string
  auth: string
  slot: 'main' | 'extra'
  reminder_date: string
  target: number
  completed: number
}

// Same wording as reminderText() in src/lib/notifications.ts.
const message = ({ target, completed }: Due) =>
  completed > 0
    ? { title: `${target - completed} push-ups to go`, body: `You've done ${completed} of ${target} today. Finish it off.` }
    : { title: `Today's goal: ${target} push-up${target === 1 ? '' : 's'}`, body: `Day ${target} is waiting for you.` }

async function sameSecret(given: string, expected: string) {
  const digest = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
  const [a, b] = await Promise.all([digest(given), digest(expected)])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}

Deno.serve(async (req) => {
  if (!(await sameSecret(req.headers.get('x-cron-secret') ?? '', env('CRON_SECRET')))) return new Response('Forbidden', { status: 403 })

  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
  // Supabase provides these itself. Newer projects only have the JSON list of secret keys.
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS')) as Record<string, string>)[0]
  const supabase = createClient(env('SUPABASE_URL'), key, { auth: { persistSession: false } })

  const { data, error } = await supabase.rpc('claim_due_reminders')
  if (error) {
    console.error('claim_due_reminders failed', error)
    return Response.json({ error: 'claim failed' }, { status: 500 })
  }

  const gone: string[] = []
  const results = await Promise.allSettled((data as Due[]).map(async (due) => {
    try {
      await webpush.sendNotification(
        { endpoint: due.endpoint, keys: { p256dh: due.p256dh, auth: due.auth } },
        JSON.stringify({ ...message(due), tag: `reminder-${due.reminder_date}-${due.slot}`, url: '/' }),
        // Still useful for a few hours if the phone is off, pointless after that.
        { TTL: 3 * 3600, urgency: 'high', timeout: 10_000 },
      )
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode
      if (status === 404 || status === 410) gone.push(due.subscription_id) // app removed or permission withdrawn
      else console.error('push failed', status, (e as Error).message)
      throw e
    }
  }))
  if (gone.length) await supabase.from('push_subscriptions').delete().in('id', gone)

  return Response.json({ sent: results.filter((r) => r.status === 'fulfilled').length, failed: results.filter((r) => r.status === 'rejected').length, removed: gone.length })
})
