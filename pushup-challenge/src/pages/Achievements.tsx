import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { useProgress } from '@/app/progress'
import { useAchievementList, useSettings, useUnlocked, useUpdateSettings } from '@/app/queries'
import { Button, buttonClass, cx, LoadError, num, PageHeader, Spinner } from '@/components/ui'
import { evaluateAchievements, type AchievementRule } from '@/lib/challenge'
import { formatDate } from '@/lib/dates'
import { errorMessage } from '@/lib/supabase'

/** The number you have to reach is the badge. */
const BADGE: Record<string, string> = { 'club-1000': '1K', 'club-10000': '10K', 'halfway-there': '½' }
const UNIT: Record<string, string> = { completed_days: 'days', total_reps: 'push-ups', streak: 'in a row', closed_days: 'days' }

export default function Achievements() {
  const { records, today } = useProgress()
  const settings = useSettings().data
  const update = useUpdateSettings()
  const list = useAchievementList()
  const stored = useUnlocked().data

  if (settings?.show_achievements === false) {
    return (
      <>
        <PageHeader title="Achievements" />
        <p className="max-w-md text-muted">Achievements are turned off. Your progress still counts, so nothing is lost if you turn them back on.</p>
        <Button variant="primary" className="mt-6" onClick={() => update.mutate({ show_achievements: true })}>Turn on achievements</Button>
      </>
    )
  }
  if (!list.data) return list.isError ? <LoadError message={errorMessage(list.error)} retry={() => void list.refetch()} /> : <Spinner />

  // Progress comes from the records on this device, so it is right even before a sync.
  // The unlock date stored in the database wins once it is known.
  const states = evaluateAchievements(list.data as AchievementRule[], records, today)
  const items = list.data.map((a) => {
    const state = states.get(a.id)!
    return { ...a, value: Math.min(state.value, a.threshold), unlockedOn: state.unlockedOn && (stored?.[a.id] ?? state.unlockedOn) }
  })
  const unlocked = items.filter((a) => a.unlockedOn).length

  return (
    <>
      <PageHeader title="Achievements"><span className="text-muted">{unlocked} of {items.length}</span></PageHeader>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 short:grid-cols-4">
        {items.map((a) => {
          const open = !!a.unlockedOn
          return (
            <li key={a.id}>
              <div className={cx('@container relative grid aspect-square place-items-center overflow-hidden rounded-3xl', open ? 'bg-accent text-on-accent' : 'bg-surface')}>
                <span aria-hidden className={cx('display text-[58cqw]', !open && 'text-faint')}>{BADGE[a.id] ?? a.threshold}</span>
                {!open && <Lock size={18} aria-hidden className="absolute top-4 right-4 text-muted" />}
                {!open && a.value > 0 && <span aria-hidden className="absolute bottom-0 left-0 h-1.5 bg-mark" style={{ width: `${(a.value / a.threshold) * 100}%` }} />}
              </div>
              <h2 className="mt-3 text-lg leading-tight font-bold">{a.name}</h2>
              <p className="mt-1 text-base leading-snug text-muted">{a.description}</p>
              <p className="mt-1.5 text-base font-semibold">
                {open ? <>Unlocked {formatDate(a.unlockedOn!, { month: 'short', day: 'numeric', year: 'numeric' })}</> : <><span className="sr-only">Locked. </span>{num(a.value)} of {num(a.threshold)} {UNIT[a.metric]}</>}
              </p>
            </li>
          )
        })}
      </ul>
      <div className="mt-12"><Link to="/settings/challenge" className={buttonClass({ variant: 'ghost' }) + ' -ml-5 text-muted!'}>Turn achievements off</Link></div>
    </>
  )
}
