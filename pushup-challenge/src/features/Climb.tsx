import { useMemo, useState, type PointerEvent } from 'react'
import { dateOfDay, dayNumber, dayStatus, TOTAL_DAYS, type Records } from '@/lib/challenge'
import { MONTHS, shortDate, type ISODate } from '@/lib/dates'
import { num } from '@/components/ui'

/** All 365 days as a staircase: each step is that day's goal, and completed steps light up. */
export function Climb({ records, today }: { records: Records; today: ISODate }) {
  const [day, setDay] = useState<number | null>(null)
  const paths = useMemo(() => {
    const p = { completed: '', rest: '', open: '', future: '', partial: '' }
    for (let d = 1; d <= TOTAL_DAYS; d++) {
      const date = dateOfDay(d)
      const record = records.get(date)
      const status = dayStatus(date, record, today)
      const bar = (h: number) => `M${d - 1} 365v${-h}h1v${h}z`
      p[status === 'completed' ? 'completed' : status === 'rest' ? 'rest' : status === 'future' ? 'future' : 'open'] += bar(d)
      if (status !== 'completed' && record?.reps) p.partial += bar(Math.min(record.reps, d))
    }
    return p
  }, [records, today])

  const shown = day ?? Math.min(TOTAL_DAYS, Math.max(1, dayNumber(today)))
  const date = dateOfDay(shown)
  const status = dayStatus(date, records.get(date), today)
  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setDay(Math.min(TOTAL_DAYS, Math.max(1, Math.ceil(((e.clientX - box.left) / box.width) * TOTAL_DAYS))))
  }
  return (
    <figure>
      <figcaption className="mb-3">
        <b>{shortDate(date)}</b>{' '}
        <span className="text-muted">
          {status === 'rest' ? 'Rest day' : status === 'future' ? `Goal ${num(shown)}` : `${num(records.get(date)?.reps ?? 0)} of ${num(shown)}`}
        </span>
      </figcaption>
      <svg viewBox="0 0 365 365" preserveAspectRatio="none" shapeRendering="crispEdges" role="img" aria-label="Every day of the challenge, with completed days highlighted"
        className="h-44 w-full touch-pan-y sm:h-56" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setDay(null)}>
        <path d={paths.future} fill="var(--surface)" />
        <path d={paths.open} fill="var(--line)" />
        <path d={paths.rest} fill="var(--muted)" />
        <path d={paths.partial} fill="var(--mark)" fillOpacity="0.45" />
        <path d={paths.completed} fill="var(--mark)" />
        <path d={`M${shown - 1} 365v${-shown}h1v${shown}z`} fill="var(--ink)" />
      </svg>
      <div aria-hidden className="mt-2 flex justify-between text-sm text-muted">{MONTHS.map((m) => <span key={m} className="flex-1">{m[0]}</span>)}</div>
    </figure>
  )
}
