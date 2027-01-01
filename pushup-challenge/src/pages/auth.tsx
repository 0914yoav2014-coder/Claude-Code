import { useQuery } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '@/app/auth'
import { useToast } from '@/app/toast'
import { Logo } from '@/components/Logo'
import { Button, buttonClass, Field, PasswordField, Spinner } from '@/components/ui'
import { errorMessage, googleSignInEnabled, supabase } from '@/lib/supabase'

const confirmUrl = () => `${location.origin}/auth/confirm`

function AuthLayout({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <main className="page mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-[max(1.5rem,var(--sal))] pt-[calc(var(--sat)+2rem)] pb-[calc(var(--sab)+2rem)]">
      <Link to="/welcome" aria-label="PushUp Challenge" className="mb-8 w-fit short:mb-4"><Logo size={48} /></Link>
      <h1 className="display text-6xl">{title}</h1>
      {intro && <p className="mt-3 text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </main>
  )
}

function GoogleButton() {
  const { data: enabled } = useQuery({ queryKey: ['google-enabled'], queryFn: googleSignInEnabled, staleTime: 3_600_000 })
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  if (!enabled) return null
  return (
    <>
      <Button variant="solid" size="lg" wide busy={busy} onClick={async () => {
        setBusy(true)
        const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: confirmUrl() } })
        if (error) { setBusy(false); toast(errorMessage(error), { kind: 'error' }) }
      }}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path fill="#4285F4" d="M23.500 12.300c0-.8-.1-1.600-.2-2.300H12v4.500h6.500a5.500 5.500 0 0 1-2.400 3.600v3h3.900c2.200-2.100 3.500-5.100 3.500-8.800Z" /><path fill="#34A853" d="M12 24c3.200 0 6-1.100 8-2.900l-3.900-3a7.200 7.200 0 0 1-10.800-3.800h-4v3.100A12 12 0 0 0 12 24Z" /><path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800l4-3.100Z" /><path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800l3.400-3.400A12 12 0 0 0 1.300 6.600l4 3.100A7.200 7.200 0 0 1 12 4.800Z" /></svg>
        Continue with Google
      </Button>
      <p className="my-6 flex items-center gap-4 text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or use email</p>
    </>
  )
}

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  return (
    <AuthLayout title="Welcome back">
      <GoogleButton />
      <form className="space-y-5" onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true); setError(null)
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        setBusy(false)
        if (error?.code === 'email_not_confirmed') return void navigate('/check-email', { state: { email: email.trim(), type: 'email' } })
        if (error) setError(errorMessage(error))
      }}>
        <Field label="Email" type="email" name="email" autoComplete="email" inputMode="email" autoCapitalize="none" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label="Password" name="password" autoComplete="current-password" required value={password} error={error} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" variant="primary" size="lg" wide busy={busy}>Sign in</Button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-x-4">
        <Link to="/forgot-password" className="flex min-h-11 items-center font-semibold underline underline-offset-4">Forgot password?</Link>
        <Link to="/signup" className="flex min-h-11 items-center font-semibold underline underline-offset-4">Create account</Link>
      </div>
    </AuthLayout>
  )
}

export function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<{ email?: string; password?: string }>({})
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  return (
    <AuthLayout title="Start at one" intro="Create an account to keep your progress on every device.">
      <GoogleButton />
      <form className="space-y-5" onSubmit={async (e) => {
        e.preventDefault()
        if (password.length < 8) return setError({ password: 'Choose a longer password, with at least 8 characters.' })
        setBusy(true); setError({})
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: confirmUrl() } })
        setBusy(false)
        if (error) return setError({ [error.code === 'weak_password' ? 'password' : 'email']: errorMessage(error) })
        // No session means the project asks people to confirm their email first.
        if (!data.session) void navigate('/check-email', { state: { email: email.trim(), type: 'email' } })
      }}>
        <Field label="Email" type="email" name="email" autoComplete="email" inputMode="email" autoCapitalize="none" required value={email} error={error.email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label="Password" name="password" autoComplete="new-password" required value={password} error={error.password} hint="At least 8 characters" onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" variant="primary" size="lg" wide busy={busy}>Create account</Button>
      </form>
      <p className="mt-5">Already have an account? <Link to="/login" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Sign in</Link></p>
    </AuthLayout>
  )
}

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  return (
    <AuthLayout title="Reset password" intro="We'll email you a link and a code to set a new one.">
      <form className="space-y-5" onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true); setError(null)
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: confirmUrl() + '/recovery' })
        setBusy(false)
        if (error) return setError(errorMessage(error))
        void navigate('/check-email', { state: { email: email.trim(), type: 'recovery' } })
      }}>
        <Field label="Email" type="email" name="email" autoComplete="email" inputMode="email" autoCapitalize="none" required value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" variant="primary" size="lg" wide busy={busy}>Email me a link</Button>
      </form>
      <Link to="/login" className="mt-5 flex min-h-11 w-fit items-center font-semibold underline underline-offset-4">Back to sign in</Link>
    </AuthLayout>
  )
}

/** After sign-up or a reset request. The code matters on iPhone, where email links open in Safari and not in the Home Screen app. */
export function CheckEmail() {
  const state = useLocation().state as { email?: string; type?: 'email' | 'recovery' } | null
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const navigate = useNavigate()
  if (!state?.email || !state.type) return <Navigate to="/login" replace />
  const { email, type } = state
  const resend = async () => {
    const { error } = type === 'email'
      ? await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: confirmUrl() } })
      : await supabase.auth.resetPasswordForEmail(email, { redirectTo: confirmUrl() + '/recovery' })
    if (error) toast(errorMessage(error), { kind: 'error' })
    else toast('Email sent again')
  }
  return (
    <AuthLayout title="Check your email" intro={<>If <b className="break-all text-ink">{email}</b> can be used here, a message is on its way. Open the link in it, or type the 6-digit code.</>}>
      <form onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true); setError(null)
        const { error } = await supabase.auth.verifyOtp({ email, token: code, type })
        setBusy(false)
        if (error) return setError(errorMessage(error))
        void navigate(type === 'recovery' ? '/reset-password' : '/', { replace: true })
      }}>
        <Field label="Code from the email" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} placeholder="000000" value={code} error={error}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className="[&_input]:text-2xl! [&_input]:font-bold [&_input]:tracking-[0.3em] [&_input]:tabular-nums" />
        <Button type="submit" variant="primary" size="lg" wide className="mt-5" busy={busy} disabled={code.length !== 6}>Continue</Button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-x-4">
        <Button variant="ghost" className="-ml-5" onClick={() => void resend()}>Send it again</Button>
        <Link to={type === 'email' ? '/signup' : '/forgot-password'} className="flex min-h-11 items-center font-semibold underline underline-offset-4">Use another email</Link>
      </div>
    </AuthLayout>
  )
}

/** Where links in emails and Google land. Handles both our templates (token_hash) and Supabase's default ones (tokens in the URL hash). */
export function Confirm() {
  const auth = useAuth()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(() => {
    const fail = new URLSearchParams(location.hash.slice(1)).get('error_description') ?? params.get('error_description')
    return fail ? errorMessage({ code: /expired|invalid/i.test(fail) ? 'otp_expired' : '' }) : null
  })
  const tokenHash = params.get('token_hash')
  const recovery = pathname.endsWith('/recovery') || params.get('type') === 'recovery'
  const [verified, setVerified] = useState(!tokenHash)

  useEffect(() => {
    if (!tokenHash) return
    void supabase.auth.verifyOtp({ token_hash: tokenHash, type: recovery ? 'recovery' : (params.get('type') as 'email') ?? 'email' })
      .then(({ error }) => (error ? setError(errorMessage(error)) : setVerified(true)))
  }, [tokenHash, recovery, params])

  useEffect(() => {
    if (!verified || error) return
    if (auth.status === 'in') void navigate(recovery ? '/reset-password' : '/', { replace: true })
    if (auth.status === 'out') {
      const timer = setTimeout(() => setError(errorMessage({ code: 'otp_expired' })), 4000)
      return () => clearTimeout(timer)
    }
  }, [auth.status, verified, error, recovery, navigate])

  if (!error) return <div className="grid min-h-dvh place-items-center"><Spinner label="Signing you in" /></div>
  return (
    <AuthLayout title="That didn't work" intro={error}>
      <Link to={recovery ? '/forgot-password' : '/login'} className={buttonClass({ variant: 'primary', size: 'lg', wide: true })}>{recovery ? 'Ask for a new link' : 'Go to sign in'}</Link>
    </AuthLayout>
  )
}

export function ResetPassword() {
  const auth = useAuth()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  if (auth.status === 'out') return <Navigate to="/forgot-password" replace />
  return (
    <AuthLayout title="New password">
      <form className="space-y-5" onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true); setError(null)
        const { error } = await supabase.auth.updateUser({ password })
        setBusy(false)
        if (error) return setError(errorMessage(error))
        toast('Password saved')
        void navigate('/', { replace: true })
      }}>
        <PasswordField label="New password" autoComplete="new-password" minLength={8} required value={password} error={error} hint="At least 8 characters" onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" variant="primary" size="lg" wide busy={busy} disabled={password.length < 8}>Save password</Button>
      </form>
    </AuthLayout>
  )
}
