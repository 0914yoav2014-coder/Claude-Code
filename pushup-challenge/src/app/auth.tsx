import type { User } from '@supabase/supabase-js'
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storedUser, supabase } from '@/lib/supabase'

type AuthState = { status: 'loading' } | { status: 'out' } | { status: 'in'; user: User }

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Start from the stored user straight away. Waiting for the auth client would leave people on the
  // launch screen for up to 30 seconds when they open the app offline with an expired token.
  // Links from emails and Google carry a new session in the URL, so those do wait.
  const [user, setUser] = useState<User | null | undefined>(() => (location.hash.includes('access_token') ? undefined : storedUser() ?? undefined))

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Offline with an expired token there is no session yet, but the person is still signed in
      // on this device. Only an explicit sign-out (or a revoked session) clears the stored user.
      const next = session?.user ?? (event === 'SIGNED_OUT' ? null : storedUser())
      setUser((prev) => (prev && next && prev.id === next.id && prev.updated_at === next.updated_at ? prev : next))
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const state = useMemo<AuthState>(
    () => (user === undefined ? { status: 'loading' } : user ? { status: 'in', user } : { status: 'out' }),
    [user],
  )
  return <AuthContext value={state}>{children}</AuthContext>
}

export function useAuth(): AuthState {
  const state = use(AuthContext)
  if (!state) throw new Error('useAuth needs AuthProvider')
  return state
}

/** For screens that only render when signed in. */
export function useUser(): User {
  const auth = useAuth()
  if (auth.status !== 'in') throw new Error('useUser needs a signed-in user')
  return auth.user
}
