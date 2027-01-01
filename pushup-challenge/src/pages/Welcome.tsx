import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Logo } from '@/components/Logo'
import { ProgressRing } from '@/components/ProgressRing'
import { buttonClass } from '@/components/ui'
import { dateOfDay, dayNumber, inChallenge } from '@/lib/challenge'
import { formatDate, localToday } from '@/lib/dates'

/** Scrub through the year: the ring gains a segment for every day. Used here and in onboarding. */
export function YearDial({ className }: { className?: string }) {
  const today = localToday()
  const [day, setDay] = useState(inChallenge(today) ? dayNumber(today) : 1)
  const [touched, setTouched] = useState(false)
  useEffect(() => {
    // One short demonstration, then it waits for the person.
    if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const stops = [30, 120, 250, 365]
    const timers = stops.map((d, i) => setTimeout(() => setDay(d), 1200 + i * 900))
    return () => timers.forEach(clearTimeout)
  }, [touched])
  return (
    <div className={className}>
      <ProgressRing target={day} reps={day} label={`Day ${day}`} className="mx-auto w-full max-w-[min(20rem,40dvh)] short:max-w-[56dvh]">
        <div>
          <p className={`display ${day < 100 ? 'text-[60cqw]' : 'text-[50cqw]'}`}>{day}</p>
          <p className="mt-[1.5cqw] text-[max(1rem,5cqw)] font-semibold text-muted">{formatDate(dateOfDay(day), { month: 'long', day: 'numeric' })}</p>
        </div>
      </ProgressRing>
      <input type="range" min={1} max={365} value={day} aria-label="Day of the year" aria-valuetext={`Day ${day}: ${day} push-ups`}
        onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)} onChange={(e) => { setTouched(true); setDay(Number(e.target.value)) }}
        className="mx-auto mt-6 block h-11 w-full max-w-xs cursor-pointer accent-(--mark) short:mt-2" />
    </div>
  )
}

export default function Welcome() {
  return (
    <main className="page mx-auto grid min-h-dvh max-w-6xl content-center gap-8 px-[max(1.5rem,var(--sal),var(--sar))] pt-[calc(var(--sat)+1.5rem)] pb-[calc(var(--sab)+1.5rem)] lg:grid-cols-2 lg:items-center lg:gap-20 short:grid-cols-2 short:items-center">
      <div className="lg:order-2 short:order-2"><YearDial /></div>
      <div>
        <p className="mb-5 flex items-center gap-3 text-lg font-bold short:mb-3"><Logo size={32} />PushUp Challenge</p>
        <h1 className="display text-[clamp(3.5rem,17vw,7.5rem)] short:text-6xl">One more every day</h1>
        <p className="mt-4 max-w-md text-lg text-muted">Day 1 of 2027 is one push-up. Day 365 is 365. Track every day, keep your streak, and bring your friends.</p>
        <div className="mt-7 flex flex-wrap gap-3 short:mt-4">
          <Link to="/signup" className={buttonClass({ variant: 'primary', size: 'lg' }) + ' flex-1 sm:flex-none'}>Create account</Link>
          <Link to="/login" className={buttonClass({ size: 'lg' }) + ' flex-1 sm:flex-none'}>Sign in</Link>
        </div>
      </div>
    </main>
  )
}
