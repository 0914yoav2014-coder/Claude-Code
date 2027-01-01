import { useEffect, useState } from 'react'
import { useSettings, useReminders, useUpdateReminders } from '@/app/queries'
import { InstallSteps } from './InstallCard'
import { Button, cx, Spinner, Switch } from '@/components/ui'
import { WEEKDAYS } from '@/lib/dates'
import { enableNotifications, getPushState, type PushState } from '@/lib/notifications'
import { errorMessage } from '@/lib/supabase'

const hhmm = (time: string | null) => time?.slice(0, 5) ?? ''

export function usePushState() {
  const [state, setState] = useState<PushState | null>(null)
  const refresh = () => void getPushState().then(setState)
  useEffect(() => {
    refresh()
    document.addEventListener('visibilitychange', refresh) // permission may have changed in system settings
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])
  return [state, setState] as const
}

/** Says plainly whether this device will show reminders, and what to do if it won't. */
export function DeviceStatus({ enabled }: { enabled: boolean }) {
  const [state, setState] = usePushState()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [steps, setSteps] = useState(false)
  if (!enabled || !state || state === 'on') return enabled && state === 'on' ? <p className="text-muted">This device will get your reminders, even when the app is closed.</p> : null
  const allow = async () => {
    setBusy(true); setError(null)
    try { setState(await enableNotifications()) } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }
  const text = {
    unsupported: "This browser can't show notifications. Your reminders still go to your other devices.",
    'needs-install': 'On iPhone and iPad, notifications only work from the Home Screen app. Add it, then turn reminders on there.',
    denied: "Notifications are blocked for this app. Allow them in your device or browser settings, then come back here.",
    'local-only': 'Reminders appear while the app is open. Push notifications are not set up for this site yet.',
    off: 'This device needs your permission to show reminders.',
  }[state]
  return (
    <div className="rounded-2xl bg-surface p-4">
      <p>{text}</p>
      {error && <p role="alert" className="mt-2 text-danger">{error}</p>}
      {state === 'off' && <Button variant="primary" className="mt-3" busy={busy} onClick={() => void allow()}>Allow notifications</Button>}
      {state === 'needs-install' && <Button variant="primary" className="mt-3" onClick={() => setSteps(true)}>Show me how</Button>}
      {steps && <InstallSteps onClose={() => setSteps(false)} />}
    </div>
  )
}

const TimeInput = ({ label, value, onCommit, disabled }: { label: string; value: string; onCommit: (v: string) => void; disabled?: boolean }) => {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input type="time" aria-label={label} disabled={disabled} required value={draft ?? value}
      onChange={(e) => setDraft(e.target.value)} onBlur={() => { if (draft && draft !== value) onCommit(draft); setDraft(null) }}
      className="h-11 w-32 min-w-0 appearance-none rounded-xl bg-raised px-1 text-center font-semibold tabular-nums disabled:opacity-40" />
  )
}

export function ReminderSettings() {
  const { data } = useReminders()
  const weekStartsOn = useSettings().data?.week_starts_on ?? 1
  const update = useUpdateReminders()
  const [asked, setAsked] = useState(0)
  if (!data) return <Spinner />
  const times = data.weekly_times as unknown as (string | null)[]
  const setTime = (day: number, time: string | null) => update.mutate({ weekly_times: times.map((t, i) => (i === day ? time : t)) as unknown as typeof data.weekly_times })
  const fallback = times.find(Boolean) ?? '18:00'
  const order = Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7)
  const first = order.map((d) => times[d]).find(Boolean)
  const uniform = times.every((t) => t === first)

  return (
    <div className="space-y-6">
      <Switch label="Daily reminders" description="Skipped once you've finished the day, and on rest days." checked={data.enabled}
        onChange={(enabled) => { update.mutate({ enabled }); if (enabled) void enableNotifications().catch(() => {}).finally(() => setAsked((n) => n + 1)) }} />
      <DeviceStatus key={`${data.enabled}-${asked}`} enabled={data.enabled} />
      <fieldset disabled={!data.enabled} className={cx('transition-opacity', !data.enabled && 'opacity-40')}>
        <legend className="mb-2 text-xl font-bold">Time for each day</legend>
        <ul>
          {order.map((day) => (
            <li key={day} className="flex min-h-15 items-center gap-3 border-t border-line first:border-t-0">
              <div className="flex-1"><Switch label={WEEKDAYS[day]!} checked={!!times[day]} disabled={!data.enabled} onChange={(on) => setTime(day, on ? fallback : null)} /></div>
              <div className="w-32 shrink-0 text-right">{times[day] && <TimeInput label={`${WEEKDAYS[day]} reminder time`} value={hhmm(times[day])} onCommit={(t) => setTime(day, t)} />}</div>
            </li>
          ))}
        </ul>
        {first && !uniform && <Button className="mt-3" onClick={() => update.mutate({ weekly_times: times.map(() => first) as unknown as typeof data.weekly_times })}>Use {hhmm(first)} every day</Button>}
      </fieldset>
      <fieldset disabled={!data.enabled} className={cx('border-t border-line pt-4 transition-opacity', !data.enabled && 'opacity-40')}>
        <legend className="sr-only">Additional reminder</legend>
        <Switch label="Second reminder" description="A last call for days you haven't finished." checked={data.extra_enabled} disabled={!data.enabled} onChange={(extra_enabled) => update.mutate({ extra_enabled })} />
        {data.extra_enabled && <div className="flex items-center justify-between py-2"><span>Every day at</span><TimeInput label="Second reminder time" value={hhmm(data.extra_time)} onCommit={(extra_time) => update.mutate({ extra_time })} /></div>}
      </fieldset>
    </div>
  )
}
