import { useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { useUser } from '@/app/auth'
import { useProgress } from '@/app/progress'
import { useProfile, useSettings, useUpdateProfile, useUpdateSettings } from '@/app/queries'
import { signOut } from '@/app/session'
import { useToast } from '@/app/toast'
import { inkOn } from '@/components/Avatar'
import { Button, ConfirmSheet, cx, Field, PageHeader, PasswordField, Segmented, Spinner, Switch } from '@/components/ui'
import { UsernameField, useUsernameCheck } from '@/components/UsernameField'
import { PicturePicker } from '@/features/PicturePicker'
import { ReminderSettings } from '@/features/ReminderSettings'
import { deleteAvatarFile } from '@/lib/avatar'
import { errorMessage, supabase, type Settings } from '@/lib/supabase'

const Page = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="max-w-xl"><PageHeader title={title} back="/settings" />{children}</div>

// ------------------------------------------------------------------ profile
const COLORS: [string, string][] = [
  ['#c8ff00', 'Lime'], ['#2ee6a6', 'Mint'], ['#22c3e6', 'Cyan'], ['#3d7bff', 'Blue'], ['#7d5cff', 'Violet'],
  ['#e14bd0', 'Magenta'], ['#ff4f6d', 'Red'], ['#ffffff', 'White'], ['#4a5048', 'Graphite'],
]

export function ProfileSettings() {
  const profile = useProfile().data
  const update = useUpdateProfile()
  const toast = useToast()
  const [name, setName] = useState<string | null>(null)
  const value = name ?? profile?.username ?? ''
  const state = useUsernameCheck(value, profile?.username)
  if (!profile) return <Page title="Profile"><Spinner /></Page>
  return (
    <Page title="Profile">
      <PicturePicker profile={profile} />
      <form className="mt-8" onSubmit={async (e) => {
        e.preventDefault()
        await update.mutateAsync({ username: value }).then(() => { setName(null); toast('Username saved') }).catch(() => {})
      }}>
        <UsernameField value={value} onChange={setName} state={state} />
        {name !== null && name !== profile.username && <Button type="submit" variant="primary" className="mt-3" busy={update.isPending} disabled={state !== 'free' && state !== 'unknown'}>Save username</Button>}
      </form>
      <fieldset className="mt-10">
        <legend className="font-semibold">Background color</legend>
        <p className="mb-4 text-base text-muted">Shown behind your profile when friends open it.</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" aria-pressed={!profile.background_color} onClick={() => update.mutate({ background_color: null })}
            className={cx('h-12 rounded-full bg-surface px-5 font-semibold', !profile.background_color && 'ring-3 ring-ink')}>None</button>
          {COLORS.map(([hex, label]) => (
            <button key={hex} type="button" aria-label={label} aria-pressed={profile.background_color === hex} onClick={() => update.mutate({ background_color: hex })}
              className={cx('grid size-12 place-items-center rounded-full ring-1 ring-line', profile.background_color === hex && 'ring-3! ring-ink! ring-offset-3 ring-offset-bg')} style={{ background: hex, color: inkOn(hex) }}>
              {profile.background_color === hex && <Check size={22} strokeWidth={3} aria-hidden />}
            </button>
          ))}
        </div>
      </fieldset>
    </Page>
  )
}

export const RemindersPage = () => <Page title="Reminders"><ReminderSettings /></Page>

// ------------------------------------------------------------------ privacy
export function PrivacySettings() {
  const s = useSettings().data
  const update = useUpdateSettings()
  if (!s) return <Page title="Privacy"><Spinner /></Page>
  const toggle = (key: keyof Settings, label: string, description: string) =>
    <Switch label={label} description={description} checked={s[key] as boolean} onChange={(v) => update.mutate({ [key]: v })} />
  return (
    <Page title="Privacy">
      <p className="mb-4 text-muted">Only friends can ever see your profile and progress. These settings decide how much.</p>
      <div className="divide-y divide-line">
        {toggle('show_on_leaderboard', 'Show me on leaderboards', 'Your completed days and streak appear on your friends’ boards.')}
        {toggle('share_today_status', "Share today's status", "Friends see whether you've finished today's goal.")}
        {toggle('share_reps', 'Share my push-up counts', 'Friends see how many you did, today and in total.')}
        {toggle('share_history', 'Share my calendar', 'Friends can look back at the days you completed.')}
      </div>
    </Page>
  )
}

// ---------------------------------------------------------------- challenge
export function ChallengeSettings() {
  const user = useUser()
  const s = useSettings().data
  const update = useUpdateSettings()
  const { clear, sync } = useProgress()
  const client = useQueryClient()
  const toast = useToast()
  const [resetting, setResetting] = useState(false)
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  if (!s) return <Page title="Challenge"><Spinner /></Page>

  const commit = (i: number) => {
    const n = Math.round(Number(drafts[i]))
    if (drafts[i] && n >= 1 && n <= 500 && n !== s.quick_add[i]) update.mutate({ quick_add: s.quick_add.map((v, j) => (j === i ? n : v)) })
    setDrafts((d) => Object.fromEntries(Object.entries(d).filter(([k]) => Number(k) !== i)))
  }
  const reset = async () => {
    const { error } = await supabase.rpc('reset_challenge')
    setResetting(false)
    if (error) return toast(errorMessage(error), { kind: 'error' })
    await clear()
    await sync()
    void client.invalidateQueries({ queryKey: [user.id] })
    toast('Challenge reset')
  }
  return (
    <Page title="Challenge">
      <fieldset>
        <legend className="font-semibold">Quick add buttons</legend>
        <p className="mb-3 text-base text-muted">The three shortcuts on your Home screen.</p>
        <div className="grid grid-cols-3 gap-3">
          {s.quick_add.map((n, i) => (
            <input key={i} type="text" inputMode="numeric" aria-label={`Quick add button ${i + 1}`} maxLength={3} value={drafts[i] ?? String(n)}
              onChange={(e) => setDrafts({ ...drafts, [i]: e.target.value.replace(/\D/g, '') })} onBlur={() => commit(i)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
              className="display h-16 w-full min-w-0 rounded-2xl bg-surface text-center text-4xl! leading-none! outline-none focus:ring-3 focus:ring-mark" />
          ))}
        </div>
      </fieldset>
      <div className="mt-8"><h2 className="mb-3 font-semibold">Week starts on</h2>
        <Segmented label="Week starts on" value={s.week_starts_on} onChange={(week_starts_on) => update.mutate({ week_starts_on })} options={[{ value: 1, label: 'Monday' }, { value: 0, label: 'Sunday' }]} /></div>
      <div className="mt-6 divide-y divide-line">
        <Switch label="Celebration screen" description="Fills the screen when you finish the day." checked={s.celebrations} onChange={(celebrations) => update.mutate({ celebrations })} />
        <Switch label="Show achievements" description="Turn off to hide them everywhere in the app." checked={s.show_achievements} onChange={(show_achievements) => update.mutate({ show_achievements })} />
        <Switch label="Achievement notifications" description="Tell me when I unlock one." checked={s.achievement_notifications && s.show_achievements} disabled={!s.show_achievements} onChange={(achievement_notifications) => update.mutate({ achievement_notifications })} />
      </div>
      <section className="mt-12 border-t border-line pt-6">
        <h2 className="text-xl font-bold">Reset Challenge</h2>
        <p className="mt-1 mb-4 text-muted">Deletes every recorded day and achievement. Your account, friends and settings stay.</p>
        <Button variant="danger" onClick={() => setResetting(true)}>Reset Challenge</Button>
      </section>
      {resetting && (
        <ConfirmSheet title="Reset your challenge?" confirm="Delete everything" typed="RESET" onConfirm={reset} onClose={() => setResetting(false)}>
          <p>All your push-ups, rest days, streaks and achievements will be deleted on every device. This can't be undone.</p>
        </ConfirmSheet>
      )}
    </Page>
  )
}

// ------------------------------------------------------------------ account
export function AccountSettings() {
  const user = useUser()
  const profile = useProfile().data
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [emailNote, setEmailNote] = useState<string | null>(null)
  const [busy, setBusy] = useState<'password' | 'email' | null>(null)
  const [errors, setErrors] = useState<{ password?: string; email?: string }>({})
  const [deleting, setDeleting] = useState(false)
  const hasPassword = user.identities?.some((i) => i.provider === 'email') ?? true

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy('password'); setErrors({})
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(null)
    if (error) return setErrors({ password: errorMessage(error) })
    setPassword('')
    toast('Password saved')
  }
  const saveEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy('email'); setErrors({})
    const { error } = await supabase.auth.updateUser({ email }, { emailRedirectTo: `${location.origin}/auth/confirm` })
    setBusy(null)
    if (error) return setErrors({ email: errorMessage(error) })
    setEmailNote(`We sent a link to ${email}. Your address changes once you open it.`)
    setEmail('')
  }
  const remove = async () => {
    try {
      await deleteAvatarFile(profile?.avatar_path ?? null)
      await supabase.rpc('delete_account').throwOnError()
      localStorage.removeItem(`puc:${user.id}:pending`)
      await signOut(user.id)
    } catch (e) {
      setDeleting(false)
      toast(errorMessage(e), { kind: 'error' })
    }
  }
  return (
    <Page title="Account">
      <form onSubmit={(e) => void saveEmail(e)}>
        <p className="font-semibold">Email</p>
        <p className="mb-5 break-all text-muted">{user.email}</p>
        <Field label="New email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" required value={email} error={errors.email} hint={emailNote} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" className="mt-3" busy={busy === 'email'} disabled={!email}>Change email</Button>
      </form>
      <form className="mt-10 border-t border-line pt-8" onSubmit={(e) => void savePassword(e)}>
        <PasswordField label={hasPassword ? 'New password' : 'Set a password'} autoComplete="new-password" minLength={8} required value={password} error={errors.password} hint="At least 8 characters" onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" className="mt-3" busy={busy === 'password'} disabled={password.length < 8}>Save password</Button>
      </form>
      <section className="mt-10 border-t border-line pt-8">
        <h2 className="text-xl font-bold">Delete account</h2>
        <p className="mt-1 mb-4 text-muted">Removes your profile, progress, friends and sign-in for good.</p>
        <Button variant="danger" onClick={() => setDeleting(true)}>Delete account</Button>
      </section>
      {deleting && (
        <ConfirmSheet title="Delete your account?" confirm="Delete account" typed="DELETE" onConfirm={remove} onClose={() => setDeleting(false)}>
          <p>Everything stored about you is deleted right away. Friends will no longer see you. This can't be undone.</p>
        </ConfirmSheet>
      )}
    </Page>
  )
}
