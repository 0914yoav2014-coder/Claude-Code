import { Bell, ChevronRight, Download, LogOut, SlidersHorizontal, EyeOff, KeyRound, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useUser } from '@/app/auth'
import { useProgress } from '@/app/progress'
import { useProfile, useSettings, useUpdateSettings } from '@/app/queries'
import { signOut } from '@/app/session'
import { applyTheme, type Theme } from '@/app/theme'
import { Avatar } from '@/components/Avatar'
import { ConfirmSheet, PageHeader, Segmented, Spinner } from '@/components/ui'
import { InstallSteps, useInstallMode } from '@/features/InstallCard'
import { install } from '@/lib/platform'

const row = 'flex min-h-16 w-full items-center gap-4 border-t border-line text-left font-semibold active:bg-surface'

export default function Settings() {
  const user = useUser()
  const profile = useProfile().data
  const settings = useSettings().data
  const update = useUpdateSettings()
  const { flush } = useProgress()
  const installMode = useInstallMode()
  const [steps, setSteps] = useState(false)
  const [leaving, setLeaving] = useState<'ask' | null>(null)
  if (!profile || !settings) return <Spinner />

  const links: [string, string, LucideIcon][] = [
    ['/settings/reminders', 'Reminders', Bell], ['/settings/challenge', 'Challenge and achievements', SlidersHorizontal],
    ['/settings/privacy', 'Privacy', EyeOff], ['/settings/account', 'Account', KeyRound],
  ]
  const logOut = async () => {
    // Try to send everything first; if that fails, say what it means before leaving.
    if (await flush()) await signOut(user.id)
    else setLeaving('ask')
  }
  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" />
      <Link to="/settings/profile" className="flex items-center gap-4 rounded-3xl bg-surface p-4">
        <Avatar person={profile} size={64} />
        <span className="min-w-0 flex-1"><b className="block truncate text-xl">{profile.username}</b><span className="block truncate text-base text-muted">{user.email}</span></span>
        <ChevronRight size={22} className="text-muted" aria-hidden />
      </Link>

      <div className="mt-8">
        <h2 className="mb-3 font-semibold">Theme</h2>
        <Segmented<Theme> label="Theme" value={settings.theme as Theme} onChange={(theme) => { applyTheme(theme); update.mutate({ theme }) }}
          options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }, { value: 'system', label: 'Automatic' }]} />
      </div>

      <nav aria-label="Settings" className="mt-8">
        {links.map(([to, label, Icon]) => (
          <Link key={to} to={to} className={row}><Icon size={22} className="text-muted" aria-hidden /><span className="flex-1">{label}</span><ChevronRight size={20} className="text-muted" aria-hidden /></Link>
        ))}
        {installMode !== 'none' && (
          <button type="button" className={row} onClick={() => (installMode === 'ios' ? setSteps(true) : void install.prompt())}>
            <Download size={22} className="text-muted" aria-hidden /><span className="flex-1">Add to Home Screen</span>
          </button>
        )}
        <button type="button" className={`${row} border-b`} onClick={() => void logOut()}><LogOut size={22} className="text-muted" aria-hidden /><span className="flex-1">Log out</span></button>
      </nav>
      {steps && <InstallSteps onClose={() => setSteps(false)} />}
      {leaving && (
        <ConfirmSheet title="Some changes haven't synced" confirm="Log out anyway" onClose={() => setLeaving(null)} onConfirm={() => signOut(user.id)}>
          <p>Your latest push-ups are only on this device. If you log out now, they'll sync the next time you log in here.</p>
        </ConfirmSheet>
      )}
    </div>
  )
}

