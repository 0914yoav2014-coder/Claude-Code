import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useUser } from '@/app/auth'
import { useProfile, useUpdateProfile } from '@/app/queries'
import { useToast } from '@/app/toast'
import { ProgressRing } from '@/components/ProgressRing'
import { RepStepper } from '@/components/RepStepper'
import { Button, Spinner } from '@/components/ui'
import { UsernameField, useUsernameCheck } from '@/components/UsernameField'
import { PicturePicker } from '@/features/PicturePicker'
import { ReminderSettings } from '@/features/ReminderSettings'
import { progressMessage } from '@/lib/challenge'
import { errorMessage, supabase } from '@/lib/supabase'
import { YearDial } from './Welcome'

const STEPS = 4

export default function Onboarding() {
  const { id } = useUser()
  const profile = useProfile().data
  const update = useUpdateProfile()
  const client = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [reps, setReps] = useState(0)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const nameState = useUsernameCheck(name, profile?.username)
  if (!profile) return <Spinner />

  const go = (to: number) => { setStep(to); window.scrollTo(0, 0) }
  const finish = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('complete_onboarding', { p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' })
    if (error) { setBusy(false); return toast(errorMessage(error), { kind: 'error' }) }
    await client.invalidateQueries({ queryKey: [id, 'profile'] })
    void navigate('/', { replace: true })
  }
  const saveName = async () => {
    setBusy(true)
    const ok = nameState === 'same' || (await update.mutateAsync({ username: name }).then(() => true).catch(() => false))
    setBusy(false)
    if (ok) go(3)
  }

  const pages = [
    {
      title: 'One more every day',
      text: 'Each day asks for as many push-ups as its number. Drag to see the year. Miss a day and you move on: nothing is added to tomorrow.',
      body: <YearDial />,
      actions: <Button variant="primary" size="lg" wide onClick={() => go(1)}>Next</Button>,
    },
    {
      title: 'Count them your way',
      text: 'Do them in one go or spread them out. Add what you did and the ring fills, one segment per push-up. Try it with 12.',
      body: (
        <>
          <ProgressRing target={12} reps={reps} label="Practice ring" className="mx-auto mb-4 w-full max-w-[min(15rem,32dvh)]"><p className="display text-[52cqw]">12</p></ProgressRing>
          <p className="mb-4 text-center text-lg font-bold" aria-live="polite">{progressMessage(reps, 12)}</p>
          <RepStepper value={reps} onChange={setReps} />
          <p className="mt-5 text-center text-base text-muted">This is only practice. Need a day off? Mark it as a rest day and your streak is safe.</p>
        </>
      ),
      actions: <Button variant="primary" size="lg" wide onClick={() => go(2)}>Next</Button>,
    },
    {
      title: 'What should friends call you?',
      text: 'Your username is how you show up on leaderboards. You can change it later.',
      body: (
        <form id="name" className="space-y-7" onSubmit={(e) => { e.preventDefault(); if (nameState === 'free' || nameState === 'same') void saveName() }}>
          <UsernameField value={name} onChange={setName} state={nameState} />
          <PicturePicker profile={profile} />
        </form>
      ),
      actions: (
        <>
          <Button type="submit" form="name" variant="primary" size="lg" wide busy={busy} disabled={nameState !== 'free' && nameState !== 'same' && nameState !== 'unknown'}>Save and continue</Button>
          <Button variant="ghost" wide onClick={() => go(3)}>Skip, use {profile.username}</Button>
        </>
      ),
    },
    {
      title: 'Want a nudge?',
      text: "Pick a time and we'll remind you on days you haven't finished.",
      body: <ReminderSettings />,
      actions: <Button variant="primary" size="lg" wide busy={busy} onClick={() => void finish()}>Start the challenge</Button>,
    },
  ]
  const page = pages[step]!
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-[max(1.5rem,var(--sal),var(--sar))] pt-[calc(var(--sat)+1rem)] pb-[calc(var(--sab)+1rem)] short:max-w-3xl">
      <div className="mb-6 flex min-h-11 items-center gap-2 short:mb-2">
        <div className="flex flex-1 gap-1.5" role="img" aria-label={`Step ${step + 1} of ${STEPS}`}>
          {pages.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-mark' : 'bg-raised'}`} />)}
        </div>
        {step > 0 ? <Button variant="ghost" className="-mr-4" onClick={() => go(step - 1)}>Back</Button> : <Button variant="ghost" className="-mr-4" busy={busy} onClick={() => void finish()}>Skip all</Button>}
      </div>
      <div key={step} className="page flex flex-1 flex-col">
        <h1 className="display text-5xl sm:text-6xl">{page.title}</h1>
        <p className="mt-3 text-lg text-muted">{page.text}</p>
        <div className="flex flex-1 flex-col justify-center py-7 *:w-full short:py-4">{page.body}</div>
        <div className="space-y-1">{page.actions}</div>
      </div>
    </main>
  )
}
