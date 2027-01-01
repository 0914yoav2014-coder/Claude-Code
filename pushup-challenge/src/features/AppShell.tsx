import { CloudOff, House, Settings, TrendingUp, Trophy, Users, type LucideIcon } from 'lucide-react'
import { Suspense, useEffect } from 'react'
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useUser } from '@/app/auth'
import { useProgress } from '@/app/progress'
import { useProfile, useReminders, useSettings } from '@/app/queries'
import { applyTheme, type Theme } from '@/app/theme'
import { Avatar } from '@/components/Avatar'
import { cx, Spinner } from '@/components/ui'
import { nextLocalReminder, getPushState, renewSubscription, showLocalReminder } from '@/lib/notifications'
import { supabase } from '@/lib/supabase'
import { Logo } from '@/components/Logo'

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/friends', label: 'Friends', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/** Keeps device-level things in step with the account: theme, time zone, push subscription. */
function useAccountSync() {
  const user = useUser()
  const settings = useSettings().data
  useEffect(() => { if (settings) applyTheme(settings.theme as Theme) }, [settings?.theme]) // eslint-disable-line react/exhaustive-deps
  useEffect(() => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    // Reminders and friends' "today" follow the person when they travel.
    if (settings && timezone && settings.timezone !== timezone) void supabase.from('user_settings').update({ timezone }).eq('user_id', user.id).then()
  }, [settings?.timezone, user.id]) // eslint-disable-line react/exhaustive-deps
  useEffect(() => { void renewSubscription().catch(() => {}) }, [user.id])
}

/** Shows reminders while the app is open, on devices that don't get push. */
function useLocalReminders() {
  const prefs = useReminders().data
  const { records, today } = useProgress()
  useEffect(() => {
    if (!prefs) return
    const next = nextLocalReminder(prefs)
    if (!next) return
    const timer = setTimeout(async () => {
      if ((await getPushState()) === 'local-only') await showLocalReminder(records, next.slot)
    }, next.at.getTime() - Date.now())
    return () => clearTimeout(timer)
  }, [prefs, records, today])
}

function SyncBadge() {
  const { syncState, sync } = useProgress()
  if (syncState !== 'offline' && syncState !== 'error') return null
  return (
    <button type="button" onClick={() => void sync()} className="mb-5 flex min-h-11 w-full items-center gap-3 rounded-2xl bg-surface px-4 py-2 text-left text-base">
      <CloudOff size={20} className="shrink-0 text-muted" aria-hidden />
      <span className="flex-1">{syncState === 'offline' ? "You're offline. Changes are saved here and sync when you reconnect." : "Can't reach the server. Changes are saved on this device."}</span>
      <span className="font-bold underline underline-offset-4">Retry</span>
    </button>
  )
}

export function AppShell() {
  useAccountSync()
  useLocalReminders()
  const profile = useProfile().data
  const showAchievements = useSettings().data?.show_achievements !== false
  const items = NAV.filter((n) => showAchievements || n.to !== '/achievements')
  const section = useLocation().pathname.split('/')[1]

  return (
    <div className="lg:pl-64 short:pl-[calc(var(--sal)+5rem)] lg:short:pl-64">
      <a href="#main" className="sr-only z-100 rounded-full bg-accent px-5 py-3 font-bold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>

      <nav aria-label="Main"
        className="fixed z-40 border-line bg-bg max-lg:inset-x-0 max-lg:bottom-0 max-lg:border-t max-lg:px-[max(0.25rem,var(--sal))] max-lg:pb-(--sab) lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:px-4 lg:py-8 max-lg:short:inset-y-0 max-lg:short:right-auto max-lg:short:left-0 max-lg:short:w-[calc(var(--sal)+5rem)] max-lg:short:border-t-0 max-lg:short:border-r max-lg:short:pr-0 max-lg:short:pl-(--sal)">
        <div className="mb-10 hidden items-center gap-3 px-3 lg:flex lg:short:mb-4">
          <Logo size={36} /><span className="display text-2xl leading-none">PushUp Challenge</span>
        </div>
        <ul className="flex lg:flex-col lg:gap-1 max-lg:short:h-full max-lg:short:flex-col max-lg:short:justify-center">
          {items.map(({ to, label, icon: Icon }) => (
            <li key={to} className="min-w-0 flex-1 lg:flex-none max-lg:short:flex-none">
              <NavLink to={to} end={to === '/'} className={({ isActive }) =>
                cx('flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-[clamp(0.6875rem,3.1vw,0.8125rem)] font-semibold tracking-tight max-lg:short:text-[0.6875rem] lg:tracking-normal transition-colors lg:min-h-12 lg:flex-row lg:justify-start lg:gap-4 lg:px-3 lg:text-lg',
                  isActive ? 'text-ink lg:bg-surface' : 'text-muted')}>
                {({ isActive }) => (<><Icon size={24} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-mark' : ''} aria-hidden /><span className="max-w-full truncate">{label}</span></>)}
              </NavLink>
            </li>
          ))}
        </ul>
        {profile && (
          <NavLink to="/settings/profile" className="mt-auto hidden min-h-14 items-center gap-3 rounded-xl px-3 font-semibold lg:flex">
            <Avatar person={profile} size={40} /><span className="truncate">{profile.username}</span>
          </NavLink>
        )}
      </nav>

      <main id="main" tabIndex={-1}
        className="mx-auto max-w-5xl px-[max(1.25rem,var(--sal),var(--sar))] pt-[calc(var(--sat)+1rem)] pb-[calc(var(--sab)+6.5rem)] outline-none sm:px-8 lg:px-12 lg:pt-12 lg:pb-16 short:pt-5 short:pr-[max(1.25rem,var(--sar))] short:pb-[calc(var(--sab)+1.5rem)] short:pl-5 lg:short:pl-12">
        <SyncBadge />
        <div key={section} className="page"><Suspense fallback={<Spinner />}><Outlet /></Suspense></div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
