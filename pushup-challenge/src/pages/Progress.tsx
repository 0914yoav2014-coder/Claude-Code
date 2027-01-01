import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Moon } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { useProgress } from '@/app/progress'
import { useSettings } from '@/app/queries'
import { cx, Figure, IconButton, LoadError, num, PageHeader, plural, Section, Segmented } from '@/components/ui'
import { Climb } from '@/features/Climb'
import { DayEditor } from '@/features/DayEditor'
import { CalendarLegend, MonthCalendar } from '@/features/MonthCalendar'
import { compareWithPrevious, computeMonths, dayNumber, dayStatus, TOTAL_DAYS, TOTAL_REPS, type MonthStats } from '@/lib/challenge'
import { formatDate, monthDates, MONTHS, type ISODate } from '@/lib/dates'

const MonthBars = lazy(() => import('@/features/charts').then((m) => ({ default: m.MonthBars })))
const CumulativeLines = lazy(() => import('@/features/charts').then((m) => ({ default: m.CumulativeLines })))

const percent = (rate: number | null) => (rate === null ? '–' : `${Math.round(rate * 100)}%`)

export default function Progress() {
  const { today, records, stats, ready, sync } = useProgress()
  const weekStartsOn = useSettings().data?.week_starts_on ?? 1
  const currentMonth = today < '2027' ? 0 : today > '2027-12-31' ? 11 : Number(today.slice(5, 7)) - 1
  const [month, setMonth] = useState(currentMonth)
  const [metric, setMetric] = useState<'reps' | 'rate'>('reps')
  const [editing, setEditing] = useState<ISODate | null>(null)
  const months = useMemo(() => computeMonths(records, today), [records, today])
  const selected = months[month]!

  if (!ready) return <LoadError message="Your progress couldn't be loaded. Check your connection." retry={() => void sync()} />

  return (
    <>
      <PageHeader title="Progress" />

      <section aria-label="Overall statistics">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 short:grid-cols-4">
          <div className="col-span-2 flex flex-col-reverse sm:col-span-4 short:col-span-4">
            <dt className="mt-2 text-muted">push-ups in total, of {num(TOTAL_REPS)} in the whole challenge</dt>
            <dd className="display text-[clamp(5.5rem,27vw,10rem)] short:text-8xl">{num(stats.totalReps)}</dd>
          </div>
          <Figure label="current streak" value={num(stats.currentStreak)} />
          <Figure label="longest streak" value={num(stats.longestStreak)} />
          <Figure label={stats.completedDays === 1 ? 'day completed' : 'days completed'} value={num(stats.completedDays)} />
          <Figure label={stats.restDays === 1 ? 'rest day' : 'rest days'} value={num(stats.restDays)} />
        </dl>
      </section>

      <Section title="The climb" aside={<span className="text-muted">{num(stats.completedDays)} of {TOTAL_DAYS} days</span>}>
        <Climb records={records} today={today} />
      </Section>

      <Section title={`${MONTHS[month]} 2027`} aside={
        <div className="-mr-2 flex short:mr-0">
          <IconButton label="Previous month" disabled={month === 0} onClick={() => setMonth(month - 1)}><ChevronLeft size={24} aria-hidden /></IconButton>
          <IconButton label="Next month" disabled={month === 11} onClick={() => setMonth(month + 1)}><ChevronRight size={24} aria-hidden /></IconButton>
        </div>}>
        <div className="grid *:min-w-0 gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,26rem)_1fr] short:grid-cols-2 short:gap-x-8">
          <div><MonthCalendar month={month} records={records} today={today} weekStartsOn={weekStartsOn} onPick={setEditing} /><CalendarLegend /></div>
          <div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-7">
              <Figure label="push-ups" value={num(selected.reps)} />
              <Figure label="of days completed" value={percent(selected.completionRate)} />
              <Figure label={selected.completedDays === 1 ? 'day completed' : 'days completed'} value={num(selected.completedDays)} />
              <Figure label={selected.incompleteDays === 1 ? 'day incomplete' : 'days incomplete'} value={num(selected.incompleteDays)} />
            </dl>
            <p className="mt-6 text-base text-muted">
              {selected.state === 'future' ? `${MONTHS[month]} asks for ${num(monthGoal(month))} push-ups.` : 'Rest days, and today until you finish it, are left out of the percentage.'}
            </p>
          </div>
        </div>
      </Section>

      <Comparison month={month} />

      <Section title="Month by month" aside={<Segmented label="Show" value={metric} onChange={setMetric} options={[{ value: 'reps', label: 'Push-ups' }, { value: 'rate', label: 'Completed' }]} />}>
        <Suspense fallback={<div className="h-64" />}>
          <MonthBars percent={metric === 'rate'} selected={month} onSelect={setMonth} label={metric === 'reps' ? 'Push-ups per month' : 'Percentage of days completed per month'}
            data={months.map((m) => metric === 'reps'
              ? { month: m.month, value: m.reps, detail: 'Push-ups' }
              : { month: m.month, value: m.completionRate === null ? null : Math.round(m.completionRate * 100), detail: 'Days completed' })} />
        </Suspense>
        <MonthTable months={months} />
      </Section>

      <DayList month={month} onPick={setEditing} />
      {editing && <DayEditor date={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

const monthGoal = (month: number) => monthDates(month).reduce((sum, d) => sum + dayNumber(d), 0)

function Comparison({ month }: { month: number }) {
  const { records, today } = useProgress()
  const c = useMemo(() => compareWithPrevious(records, month, today), [records, month, today])
  const data = useMemo(() => {
    if (!c) return []
    const now = monthDates(month), before = monthDates(month - 1)
    let a = 0, b = 0
    return Array.from({ length: Math.max(now.length, before.length) }, (_, i) => {
      const current = now[i], previous = before[i]
      return {
        x: i + 1,
        current: current && current <= today ? (a += records.get(current)?.reps ?? 0) : null,
        previous: previous ? (b += records.get(previous)?.reps ?? 0) : null,
      }
    })
  }, [c, month, records, today])
  if (!c) {
    return month === 0
      ? <Section title="Compared with last month"><p className="text-muted">January is the first month. Comparisons start in February.</p></Section>
      : null
  }
  const name = MONTHS[month]!, previousName = MONTHS[month - 1]!
  const rateDelta = c.current.completionRate !== null && c.previous.completionRate !== null ? Math.round(c.current.completionRate * 100) - Math.round(c.previous.completionRate * 100) : null
  return (
    <Section title={`${name} and ${previousName}`}>
      <dl className="mb-7 grid grid-cols-3 gap-4">
        <Delta label="push-ups" value={c.current.reps - c.previous.reps} />
        <Delta label="days completed" value={c.current.completedDays - c.previous.completedDays} />
        <Delta label="completion" value={rateDelta} unit=" pts" />
      </dl>
      <Suspense fallback={<div className="h-72" />}>
        <CumulativeLines label={`Running total of push-ups, ${name} and ${previousName}`} data={data} xTicks={[1, 8, 15, 22, 29]} xLabel={(x) => `Day ${x} of the month`}
          series={[{ key: 'current', name, color: 'var(--mark)' }, { key: 'previous', name: previousName, color: 'var(--muted)' }]} />
      </Suspense>
      {c.partial && <p className="mt-4 text-base text-muted">The numbers compare the first {plural(c.days, 'day')} of each month.</p>}
    </Section>
  )
}

function Delta({ label, value, unit = '' }: { label: string; value: number | null; unit?: string }) {
  const Icon = value === null || value === 0 ? null : value > 0 ? ArrowUp : ArrowDown
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="mt-1 text-base leading-tight text-muted">{label}</dt>
      <dd className="flex items-center gap-1 text-2xl font-bold tabular-nums">
        {Icon && <Icon size={20} strokeWidth={3} className={value! > 0 ? 'text-mark' : 'text-muted'} aria-hidden />}
        {value === null ? '–' : value === 0 ? 'Same' : <><span className="sr-only">{value > 0 ? 'up' : 'down'} </span>{num(Math.abs(value))}{unit}</>}
      </dd>
    </div>
  )
}

const cell = 'py-3 pr-3 text-right last:pr-0 first:text-left tabular-nums'

function MonthTable({ months }: { months: MonthStats[] }) {
  const started = months.filter((m) => m.state !== 'future')
  return (
    <details className="group mt-4">
      <summary className="flex min-h-11 w-fit list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden"><ChevronRight size={20} className="transition-transform group-open:rotate-90" aria-hidden />Show as table</summary>
      <table className="mt-2 w-full border-collapse">
        <thead className="text-muted"><tr className="border-b border-line">{['Month', 'Push-ups', 'Days', 'Rest', 'Rate'].map((h) => <th key={h} scope="col" className={cx(cell, 'font-semibold')}>{h}</th>)}</tr></thead>
        <tbody>
          {started.map((m) => (
            <tr key={m.month} className="border-b border-line"><th scope="row" className={cx(cell, 'font-semibold')}>{MONTHS[m.month]}</th><td className={cell}>{num(m.reps)}</td><td className={cell}>{m.completedDays}</td><td className={cell}>{m.restDays}</td><td className={cell}>{percent(m.completionRate)}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

function DayList({ month, onPick }: { month: number; onPick: (date: ISODate) => void }) {
  const { records, today } = useProgress()
  const dates = monthDates(month).filter((d) => d <= today).reverse()
  return (
    <Section title={`Daily records for ${MONTHS[month]}`}>
      {dates.length === 0 ? <p className="text-muted">No days yet. {MONTHS[month]} starts with a goal of {dayNumber(monthDates(month)[0]!)}.</p> : (
        <ul>
          {dates.map((date) => {
            const record = records.get(date)
            const status = dayStatus(date, record, today)
            const goal = dayNumber(date)
            return (
              <li key={date} className="border-t border-line first:border-t-0">
                <button type="button" onClick={() => onPick(date)} className="flex min-h-15 w-full items-center gap-4 py-2 text-left active:bg-surface">
                  <span className={cx('grid size-9 shrink-0 place-items-center rounded-full', status === 'completed' ? 'bg-accent text-on-accent' : 'bg-raised text-muted')}>
                    {status === 'completed' ? <Check size={18} strokeWidth={3.5} aria-hidden /> : status === 'rest' ? <Moon size={17} aria-hidden /> : null}
                  </span>
                  <span className="flex-1 leading-tight"><b className="block">{formatDate(date, { weekday: 'long' })} {Number(date.slice(8))}</b>
                    <span className="text-base text-muted">{{ completed: 'Completed', rest: 'Rest day', incomplete: 'Incomplete', today: 'In progress', future: '' }[status]}</span></span>
                  <span className="text-right tabular-nums"><b className="text-xl">{num(record?.reps ?? 0)}</b> <span className="text-muted">of {goal}</span></span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Section>
  )
}

