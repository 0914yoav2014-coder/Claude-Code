import { Moon } from 'lucide-react'
import { useState } from 'react'
import { useProgress } from '@/app/progress'
import { useToast } from '@/app/toast'
import { RepStepper } from '@/components/RepStepper'
import { Button, cx, plural, Sheet } from '@/components/ui'
import { dayNumber, isCompleted } from '@/lib/challenge'
import { longDate, shortDate, type ISODate } from '@/lib/dates'

/** Corrects or fills in any day that has started. */
export function DayEditor({ date, onClose }: { date: ISODate; onClose: () => void }) {
  const { records, record, today } = useProgress()
  const toast = useToast()
  const saved = records.get(date)
  const [reps, setReps] = useState(saved?.reps ?? 0)
  const [rest, setRest] = useState(saved?.rest ?? false)
  const target = dayNumber(date)
  const done = reps >= target

  const save = () => {
    const wasDone = isCompleted(saved)
    record(date, { reps, rest })
    onClose()
    if (date !== today) toast(done && !wasDone ? `${shortDate(date)} completed` : `${shortDate(date)} saved`)
  }
  return (
    <Sheet title={longDate(date)} onClose={onClose}>
      <p className="mb-6 text-muted">Day {target}. The goal {date === today ? 'is' : 'was'} {plural(target, 'push-up')}.</p>
      <RepStepper value={reps} onChange={setReps} />
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={() => setReps(target)} disabled={reps === target}>Set to {target}</Button>
        <Button onClick={() => setRest(!rest)} aria-pressed={rest} disabled={done} className={cx(rest && !done && 'bg-ink! text-bg!')}>
          <Moon size={18} aria-hidden /> Rest day
        </Button>
      </div>
      <p className="mt-4 min-h-6 text-center text-base text-muted" aria-live="polite">
        {done ? 'Goal completed' : rest ? "Rest day. It won't break your streak." : `${target - reps} to go`}
      </p>
      <Button variant="primary" size="lg" wide className="mt-4" onClick={save}>Save</Button>
    </Sheet>
  )
}
