import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '@/app/auth'
import { pendingInvite } from '@/app/invite'
import { useToast } from '@/app/toast'
import { Avatar } from '@/components/Avatar'
import { Logo } from '@/components/Logo'
import { Button, buttonClass, LoadError, Spinner } from '@/components/ui'
import { errorMessage, supabase } from '@/lib/supabase'

/** Opens for anyone with the link, with or without an account. */
export default function Invite() {
  const { code = '' } = useParams()
  const auth = useAuth()
  const client = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const signedIn = auth.status === 'in'
  const invite = useQuery({
    queryKey: ['invite', code, auth.status],
    enabled: auth.status !== 'loading',
    queryFn: async () => (await supabase.rpc('lookup_invite', { p_code: code }).throwOnError()).data[0] ?? null,
  })
  const person = invite.data

  // Survives sign-up and onboarding; cleared once the person has decided.
  useEffect(() => {
    if (person && !signedIn) pendingInvite.set(code)
    if (signedIn) pendingInvite.clear()
  }, [person, signedIn, code])

  const accept = async () => {
    setBusy(true)
    const { data, error } = await supabase.rpc('accept_invite', { p_code: code })
    setBusy(false)
    if (error) return toast(errorMessage(error), { kind: 'error' })
    await client.invalidateQueries({ queryKey: [signedIn ? auth.user.id : '', 'leaderboard'] })
    toast(`You and ${data} are now friends`)
    void navigate('/friends', { replace: true })
  }

  return (
    <main className="page mx-auto grid min-h-dvh max-w-md place-items-center px-[max(1.5rem,var(--sal),var(--sar))] pt-[calc(var(--sat)+1.5rem)] pb-[calc(var(--sab)+1.5rem)] text-center">
      <div className="w-full">
        {invite.isPending ? <Spinner /> : invite.isError ? <LoadError message={errorMessage(invite.error)} retry={() => void invite.refetch()} /> : !person ? (
          <>
            <Logo size={56} /><h1 className="display mt-6 text-5xl">This invite isn't active</h1>
            <p className="mt-3 text-muted">It may have been replaced, or part of the link is missing. Ask your friend for a new one.</p>
            <Link to="/" className={buttonClass({ variant: 'primary', size: 'lg' }) + ' mt-8'}>Open PushUp Challenge</Link>
          </>
        ) : (
          <>
            <Avatar person={person} size={112} className="mx-auto" />
            <h1 className="display mt-6 text-5xl break-words">{person.is_self ? 'This is your own invite' : person.already_friends ? `You and ${person.username} are already friends` : `${person.username} wants you in`}</h1>
            <p className="mt-3 text-lg text-muted">
              {person.is_self ? 'Send it to someone you want to do the challenge with.' : person.already_friends ? 'See how you compare.' : 'The 2027 push-up challenge: one on day one, 365 on day 365. Join and follow each other’s progress.'}
            </p>
            <div className="mt-8 space-y-3">
              {person.is_self || person.already_friends ? <Link to="/friends" className={buttonClass({ variant: 'primary', size: 'lg', wide: true })}>Go to friends</Link>
                : signedIn ? (
                  <>
                    <Button variant="primary" size="lg" wide busy={busy} onClick={() => void accept()}>Add {person.username} as a friend</Button>
                    <Link to="/" className={buttonClass({ variant: 'ghost', wide: true })}>Not now</Link>
                  </>
                ) : (
                  <>
                    <Link to="/signup" className={buttonClass({ variant: 'primary', size: 'lg', wide: true })}>Create account</Link>
                    <Link to="/login" className={buttonClass({ size: 'lg', wide: true })}>I already have one</Link>
                  </>
                )}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
