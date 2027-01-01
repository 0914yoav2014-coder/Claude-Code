import { Check, Moon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useProgress } from '@/app/progress'
import { useSettings } from '@/app/queries'
import { ProgressRing } from '@/components/ProgressRing'
import { RepStepper } from '@/components/RepStepper'
import { Button, buttonClass, cx, Figure, LoadError, num, plural, Spinner } from '@/components/ui'
import { DayEditor } from '@/features/DayEditor'
import { InstallCard } from '@/features/InstallCard'
import { ReceivedReactions } from '@/features/reactions'
import { CHALLENGE_END, CHALLENGE_START, dayNumber, dayStatus, inChallenge, progressMessage, TOTAL_DAYS, TOTAL_REPS } from '@/lib/challenge'
import { addDays, daysBetween, formatDate, longDate, weekday, type ISODate } from '@/lib/dates'

export default function Home() {
  const { today, ready, syncState, sync } = useProgress()
  if (!ready) return syncState === 'synced' || syncState === 'pending' ? <Spinner /> : <LoadError message="Your progress couldn't be loaded. Check your connection." retry={() => void sync()} />
  return (
    <>
      {today < CHALLENGE_START ? <BeforeStart /> : today > CHALLENGE_END ? <AfterEnd /> : <Today />}
      <div className="mt-8 space-y-3 empty:hidden lg:max-w-xl"><ReceivedReactions /><InstallCard /></div>
    </>
  )
}

function Today() {
  const { today, records, stats, record } = useProgress()
  const settings = useSettings().data
  const day = records.get(today)
  const reps = day?.reps ?? 0
  const target = dayNumber(today)
  const status = dayStatus(today, day, today)
  const done = status === 'completed'
  const resting = status === 'rest'
  const left = Math.max(0, target - reps)
  const percent = Math.min(100, Math.floor((reps / target) * 100))

  return (
    <>
      <header className="mb-5 flex items-baseline justify-between gap-4 lg:mb-10 short:mb-2">
        <h1 className="text-xl font-bold lg:text-2xl">{longDate(today)}</h1>
        <p className="text-muted">Day {target} of {TOTAL_DAYS}</p>
      </header>

      <div className="grid *:min-w-0 gap-x-16 gap-y-7 compact:gap-y-4 lg:grid-cols-2 lg:items-center short:grid-cols-2 short:items-center short:gap-x-8">
        <ProgressRing target={target} reps={reps} dimmed={resting} label="Today's push-ups"
          className="mx-auto w-full max-w-[min(22rem,38dvh)] compact:max-w-[36dvh] lg:max-w-[28rem] short:max-w-[min(100%,72dvh)]">
          <div>
            <p className={cx('display', target < 100 ? 'text-[60cqw]' : 'text-[50cqw]')}>{target}</p>
            <p className="mt-[1.5cqw] text-[max(1rem,5cqw)] font-semibold text-muted">{target === 1 ? 'push-up today' : 'push-ups today'}</p>
          </div>
        </ProgressRing>

        <div className="mx-auto w-full max-w-md">
          <p aria-live="polite" className="flex min-h-8 items-center justify-center gap-2 text-center text-xl font-bold">
            {done && <Check size={24} strokeWidth={3.5} className="text-mark" aria-hidden />}
            {resting && <Moon size={22} className="text-muted" aria-hidden />}
            {resting ? 'Rest day. Your streak is safe.' : progressMessage(reps, target)}
          </p>
          <dl className="mt-4 mb-6 compact:mt-2 compact:mb-4 grid grid-cols-3 text-center short:mt-2 short:mb-4 [&_dd]:text-4xl">
            <Figure label="done" value={num(reps)} />
            <Figure label="left" value={num(left)} />
            <Figure label="of goal" value={`${percent}%`} />
          </dl>

          <RepStepper value={reps} onChange={(n) => record(today, { reps: n })} />
          <div className="mt-4 flex gap-2">
            {(settings?.quick_add ?? [5, 10, 25]).map((n, i) => (
              <Button key={i} className="flex-1 px-2!" aria-label={`Add ${n}`} onClick={() => record(today, { reps: Math.min(5000, reps + n) })}>+{n}</Button>
            ))}
            <Button variant="solid" className="flex-[1.6] px-2!" disabled={done} onClick={() => record(today, { reps: target })}>All done</Button>
          </div>
          <div className="mt-2 text-center">
            <Button variant="ghost" aria-pressed={!!day?.rest} disabled={done} className="text-muted!" onClick={() => record(today, { rest: !day?.rest })}>
              <Moon size={18} aria-hidden />{day?.rest ? 'Undo rest day' : 'Mark as rest day'}
            </Button>
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-6 border-t border-line pt-6 lg:mt-12 lg:pt-8">
        <Figure label="day streak" value={num(stats.currentStreak)} />
        <Figure label="push-ups in total" value={num(stats.totalReps)} />
      </dl>
      <Week weekStartsOn={settings?.week_starts_on ?? 1} />
    </>
  )
}

/** This week at a glance. Tap a day to correct it. */
function Week({ weekStartsOn }: { weekStartsOn: number }) {
  const { today, records } = useProgress()
  const [editing, setEditing] = useState<ISODate | null>(null)
  const first = addDays(today, -((weekday(today) - weekStartsOn + 7) % 7))
  return (
    <section aria-labelledby="week" className="mt-8 border-t border-line pt-6 lg:mt-10">
      <div className="mb-3 flex items-center justify-between"><h2 id="week" className="text-lg font-bold">This week</h2><Link to="/progress" className="flex min-h-11 items-center font-bold">All days</Link></div>
      <ol className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }, (_, i) => addDays(first, i)).map((date) => {
          const status = dayStatus(date, records.get(date), today)
          const active = inChallenge(date) && date <= today
          const reps = records.get(date)?.reps ?? 0
          return (
            <li key={date}>
              <button type="button" disabled={!active} onClick={() => setEditing(date)}
                className="flex w-full flex-col items-center gap-2 rounded-xl py-1.5 active:bg-surface">
                <span className="sr-only">{inChallenge(date) ? `${longDate(date)}: ${status === 'completed' ? 'completed' : status === 'rest' ? 'rest day' : active ? `${reps} of ${dayNumber(date)}` : `goal ${dayNumber(date)}`}` : longDate(date)}</span>
                <span aria-hidden className={cx('text-base', date === today ? 'font-bold' : 'text-muted')}>{formatDate(date, { weekday: 'short' })}</span>
                <span aria-hidden className={cx('grid aspect-square w-full max-w-12 place-items-center rounded-full text-base font-bold tabular-nums',
                  status === 'completed' ? 'bg-accent text-on-accent' : status === 'rest' ? 'bg-raised text-ink' : status === 'future' || !inChallenge(date) ? 'text-muted' : 'ring-2 ring-line ring-inset',
                  date === today && status === 'today' && 'ring-mark!')}>
                  {status === 'completed' ? <Check size={20} strokeWidth={3.5} aria-hidden /> : status === 'rest' ? <Moon size={18} aria-hidden /> : inChallenge(date) ? dayNumber(date) : '–'}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {editing && <DayEditor date={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

function BeforeStart() {
  const { today } = useProgress()
  const days = daysBetween(today, CHALLENGE_START)
  return (
    <div className="grid min-h-[60dvh] place-items-center text-center">
      <div>
        <p className="display text-[clamp(8rem,42vw,16rem)]">{days}</p>
        <h1 className="mt-4 text-2xl font-bold">{days === 1 ? 'day' : 'days'} until day one</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">The challenge starts on January 1 with a single push-up. Set up your reminders and invite friends while you wait.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/friends" className={buttonClass({ variant: 'primary' })}>Invite friends</Link>
          <Link to="/settings/reminders" className={buttonClass()}>Set reminders</Link>
        </div>
      </div>
    </div>
  )
}

function AfterEnd() {
  const { stats } = useProgress()
  return (
    <div className="lg:py-10">
      <h1 className="display text-[clamp(4rem,20vw,9rem)]">That was 2027.</h1>
      <p className="mt-4 max-w-md text-lg text-muted">The challenge ended on December 31. You did {num(stats.totalReps)} of {num(TOTAL_REPS)} push-ups and completed {plural(stats.completedDays, 'day')}.</p>
      <dl className="mt-10 grid grid-cols-2 gap-8 border-t border-line pt-8 sm:grid-cols-4">
        <Figure label="push-ups" value={num(stats.totalReps)} />
        <Figure label="days completed" value={num(stats.completedDays)} />
        <Figure label="longest streak" value={num(stats.longestStreak)} />
        <Figure label="rest days" value={num(stats.restDays)} />
      </dl>
      <Link to="/progress" className={buttonClass({ variant: 'primary', size: 'lg' }) + ' mt-10'}>See the whole year</Link>
    </div>
  )
}
