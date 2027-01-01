import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { createBrowserRouter, Link, Navigate, Outlet, RouterProvider, useRouteError } from 'react-router'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { AuthProvider, useAuth } from '@/app/auth'
import { pendingInvite } from '@/app/invite'
import { ProgressProvider } from '@/app/progress'
import { persister, queryClient, useProfile } from '@/app/queries'
import { signOut } from '@/app/session'
import { ToastProvider, useToast } from '@/app/toast'
import { Boot } from '@/components/Boot'
import { Button, buttonClass, LoadError, useKeyboardInset } from '@/components/ui'
import { AppShell } from '@/features/AppShell'
import { errorMessage } from '@/lib/supabase'
import { CheckEmail, Confirm, ForgotPassword, Login, ResetPassword, Signup } from '@/pages/auth'
import Achievements from '@/pages/Achievements'
import Friends from '@/pages/Friends'
import Home from '@/pages/Home'
import Invite from '@/pages/Invite'
import Onboarding from '@/pages/Onboarding'
import Settings from '@/pages/Settings'
import { AccountSettings, ChallengeSettings, PrivacySettings, ProfileSettings, RemindersPage } from '@/pages/SettingsPages'
import Welcome from '@/pages/Welcome'

const Progress = lazy(() => import('@/pages/Progress'))
const Friend = lazy(() => import('@/pages/Friend'))

/** Signed-in area. Loads the profile first, because it decides between onboarding and the app. */
function RequireUser() {
  const auth = useAuth()
  if (auth.status === 'loading') return <Boot />
  if (auth.status === 'out') return <Navigate to="/welcome" replace />
  return <SignedIn key={auth.user.id} userId={auth.user.id} />
}

function SignedIn({ userId }: { userId: string }) {
  const profile = useProfile()
  if (!profile.data) {
    if (!profile.isError) return <Boot />
    return (
      <div className="mx-auto max-w-md px-6 pt-[calc(var(--sat)+4rem)] text-center">
        <LoadError message={errorMessage(profile.error)} retry={() => void profile.refetch()} />
        <Button variant="ghost" onClick={() => void signOut(userId)}>Log out</Button>
      </div>
    )
  }
  return <Outlet />
}

function Onboarded() {
  const profile = useProfile()
  if (!profile.data?.onboarded_at) {
    // The cached profile may be from before onboarding was finished, here or on another device.
    return profile.isFetching ? <Boot /> : <Navigate to="/onboarding" replace />
  }
  const invite = pendingInvite.get()
  if (invite) return <Navigate to={`/invite/${invite}`} replace />
  return <ProgressProvider><AppShell /></ProgressProvider>
}

function GuestOnly({ children }: { children: ReactNode }) {
  const auth = useAuth()
  if (auth.status === 'loading') return <Boot />
  return auth.status === 'in' ? <Navigate to="/" replace /> : children
}

function NotFound() {
  return (
    <div className="grid min-h-[70dvh] place-items-center text-center">
      <div><h1 className="display text-6xl">Nothing here</h1><p className="mt-3 mb-8 text-muted">This page doesn't exist.</p><Link to="/" className={buttonClass({ variant: 'primary', size: 'lg' })}>Go to Home</Link></div>
    </div>
  )
}

function Crash() {
  const error = useRouteError()
  useEffect(() => console.error(error), [error])
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div><h1 className="display text-6xl">The app stopped</h1><p className="mx-auto mt-3 mb-8 max-w-sm text-muted">What you've recorded is safe. Reload to continue.</p><Button variant="primary" size="lg" onClick={() => location.assign('/')}>Reload</Button></div>
    </main>
  )
}

function Root() {
  const toast = useToast()
  useKeyboardInset()
  const { updateServiceWorker } = useRegisterSW({
    onNeedRefresh: () => toast('A new version is ready', { sticky: true, action: { label: 'Update', run: () => void updateServiceWorker(true) } }),
    onRegisteredSW: (_url, reg) => {
      // A Home Screen app can stay open for days, so look for updates when it comes back to the front.
      if (reg) document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void reg.update().catch(() => {}) })
    },
  })
  return <><div className="status-bar-backdrop" /><Suspense fallback={<Boot />}><Outlet /></Suspense></>
}

const guest = (element: ReactNode) => <GuestOnly>{element}</GuestOnly>

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <Crash />,
    children: [
      { path: 'welcome', element: guest(<Welcome />) },
      { path: 'login', element: guest(<Login />) },
      { path: 'signup', element: guest(<Signup />) },
      { path: 'forgot-password', element: guest(<ForgotPassword />) },
      { path: 'check-email', element: <CheckEmail /> },
      { path: 'auth/confirm', element: <Confirm /> },
      { path: 'auth/confirm/recovery', element: <Confirm /> },
      { path: 'reset-password', element: <ResetPassword /> },
      { path: 'invite/:code', element: <Invite /> },
      {
        element: <RequireUser />,
        children: [
          { path: 'onboarding', element: <Onboarding /> },
          {
            element: <Onboarded />,
            children: [
              { index: true, element: <Home /> },
              { path: 'progress', element: <Progress /> },
              { path: 'achievements', element: <Achievements /> },
              { path: 'friends', element: <Friends /> },
              { path: 'friends/:id', element: <Friend /> },
              { path: 'settings', element: <Settings /> },
              { path: 'settings/profile', element: <ProfileSettings /> },
              { path: 'settings/reminders', element: <RemindersPage /> },
              { path: 'settings/privacy', element: <PrivacySettings /> },
              { path: 'settings/challenge', element: <ChallengeSettings /> },
              { path: 'settings/account', element: <AccountSettings /> },
              { path: '*', element: <NotFound /> },
            ],
          },
        ],
      },
    ],
  },
])

export default function App() {
  return (
    // The cached copy is for showing something at once. It may be old, so always check with the server too.
    <PersistQueryClientProvider onSuccess={() => void queryClient.invalidateQueries()} client={queryClient} persistOptions={{ persister, maxAge: 30 * 86_400_000, buster: '1' }}>
      <AuthProvider>
        <ToastProvider><RouterProvider router={router} /></ToastProvider>
      </AuthProvider>
    </PersistQueryClientProvider>
  )
}
