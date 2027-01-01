import { Check, Moon } from 'lucide-react'
import { cx } from '@/components/ui'
import { dayNumber, dayStatus, type DayStatus, type Records } from '@/lib/challenge'
import { longDate, monthDates, weekday, WEEKDAYS, type ISODate } from '@/lib/dates'

const WORDS: Record<DayStatus, string> = { completed: 'completed', rest: 'rest day', incomplete: 'incomplete', today: 'in progress', future: 'upcoming' }

/** One month. Every day shows its goal; days that have started open for editing. */
export function MonthCalendar({ month, records, today, weekStartsOn, onPick }: {
  month: number; records: Records; today: ISODate; weekStartsOn: number; onPick?: (date: ISODate) => void
}) {
  const dates = monthDates(month)
  const lead = (weekday(dates[0]!) - weekStartsOn + 7) % 7
  return (
    <div>
      <div aria-hidden className="mb-2 grid grid-cols-7 gap-1 text-center text-sm font-semibold text-muted">
        {Array.from({ length: 7 }, (_, i) => <span key={i}>{WEEKDAYS[(i + weekStartsOn) % 7]!.slice(0, 2)}</span>)}
      </div>
      <ol className="grid grid-cols-7 gap-1">
        {dates.map((date, i) => {
          const record = records.get(date)
          const status = dayStatus(date, record, today)
          const goal = dayNumber(date)
          const share = Math.min(1, (record?.reps ?? 0) / goal)
          return (
            <li key={date} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}>
              <button type="button" disabled={!onPick || status === 'future'} onClick={() => onPick?.(date)}
                className={cx('relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-xl leading-none transition-transform enabled:active:scale-95',
                  status === 'completed' && 'bg-accent text-on-accent', status === 'rest' && 'bg-raised', status === 'incomplete' && 'bg-surface',
                  status === 'today' && 'bg-surface ring-2 ring-mark ring-inset', status === 'future' && 'text-muted')}>
                <span className="sr-only">{`${longDate(date)}, goal ${goal}, ${WORDS[status]}${record?.reps ? `, ${record.reps} done` : ''}`}</span>
                <span aria-hidden className="text-base font-bold tabular-nums">{Number(date.slice(8))}</span>
                <span aria-hidden className={cx('mt-1 grid h-4 place-items-center text-xs tabular-nums', status === 'completed' ? '' : 'text-muted')}>
                  {status === 'completed' ? <Check size={15} strokeWidth={4} aria-hidden /> : status === 'rest' ? <Moon size={14} aria-hidden /> : goal}
                </span>
                {share > 0 && status !== 'completed' && <span aria-hidden className="absolute bottom-0 left-0 h-1 bg-mark" style={{ width: `${share * 100}%` }} />}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function CalendarLegend() {
  const items = [
    { name: 'Completed', look: 'bg-accent' }, { name: 'Incomplete', look: 'bg-surface ring-1 ring-line ring-inset' },
    { name: 'Rest day', look: 'bg-raised', icon: true }, { name: 'Upcoming', look: 'ring-1 ring-line ring-inset' },
  ]
  return (
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-base text-muted">
      {items.map((i) => <li key={i.name} className="flex items-center gap-2"><span className={cx('grid size-5 place-items-center rounded-md', i.look)}>{i.icon && <Moon size={11} aria-hidden />}</span>{i.name}</li>)}
    </ul>
  )
}
