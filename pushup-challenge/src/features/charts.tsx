import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { num } from '@/components/ui'
import { MONTHS } from '@/lib/dates'

// Loaded on demand with the pages that use it, so Recharts stays out of the first download.
// Its entrance animation is off because it replays on every resize, including rotating a phone.

const axis = { tickLine: false, axisLine: false, tick: { fill: 'var(--muted)', fontSize: 14 } } as const
const compact = (n: number) => (n >= 10_000 ? `${n / 1000}K` : num(n))

interface TipRow { name: string; value: string; color?: string }
function Tip({ title, rows }: { title: string; rows: TipRow[] }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3 text-base shadow-xl">
      <p className="font-bold">{title}</p>
      {rows.map((r) => (
        <p key={r.name} className="flex items-center gap-2 whitespace-nowrap">
          {r.color && <span className="h-0.5 w-4 rounded-full" style={{ background: r.color }} />}
          <span className="text-muted">{r.name}</span><span className="ml-auto pl-3 font-semibold tabular-nums">{r.value}</span>
        </p>
      ))}
    </div>
  )
}

export interface MonthBar { month: number; value: number | null; detail: string }

export function MonthBars({ data, percent, selected, onSelect, label }: {
  data: MonthBar[]; percent?: boolean; selected: number; onSelect: (month: number) => void; label: string
}) {
  return (
    <div className="h-64" role="group" aria-label={label}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} onClick={(s) => { if (s?.activeTooltipIndex != null) onSelect(Number(s.activeTooltipIndex)) }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="month" {...axis} interval={0} tickFormatter={(m: number) => MONTHS[m]![0]!} />
          <YAxis {...axis} width={percent ? 46 : 52} tickCount={percent ? 3 : 4} allowDecimals={false} domain={percent ? [0, 100] : [0, 'auto']} tickFormatter={(v: number) => (percent ? `${v}%` : compact(v))} />
          <Tooltip cursor={{ fill: 'var(--surface)' }} isAnimationActive={false}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as MonthBar | undefined
              return active && d ? <Tip title={MONTHS[d.month]!} rows={[{ name: d.detail, value: d.value === null ? 'No days yet' : percent ? `${d.value}%` : num(d.value) }]} /> : null
            }} />
          <Bar dataKey="value" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} className="cursor-pointer">
            {data.map((d) => <Cell key={d.month} fill={d.month === selected ? 'var(--mark)' : 'color-mix(in srgb, var(--mark) 50%, var(--bg))'} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export interface Series { key: string; name: string; color: string }

export function CumulativeLines({ data, series, xLabel, xTicks, xFormat, label }: {
  data: Record<string, number | null>[]; series: Series[]; xLabel: (x: number) => string; xTicks?: number[]; xFormat?: (x: number) => string; label: string
}) {
  return (
    <figure aria-label={label}>
      <figcaption className="mb-4 flex flex-wrap gap-x-6 gap-y-1">
        {series.map((s) => <span key={s.key} className="flex items-center gap-2"><span aria-hidden className="h-1 w-5 rounded-full" style={{ background: s.color }} />{s.name}</span>)}
      </figcaption>
      <div className="h-60">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="x" type="number" domain={['dataMin', 'dataMax']} {...axis} ticks={xTicks} tickFormatter={xFormat} />
            <YAxis {...axis} width={52} tickCount={4} allowDecimals={false} tickFormatter={compact} />
            <Tooltip cursor={{ stroke: 'var(--muted)', strokeWidth: 1 }} isAnimationActive={false}
              content={({ active, payload, label: x }) => active && payload?.length
                ? <Tip title={xLabel(Number(x))} rows={series.flatMap((s) => { const v = payload.find((p) => p.dataKey === s.key)?.value; return v == null ? [] : [{ name: s.name, value: num(Number(v)), color: s.color }] })} />
                : null} />
            {series.map((s) => (
              <Line key={s.key} dataKey={s.key} stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" type="linear" isAnimationActive={false}
                dot={data.filter((d) => d[s.key] != null).length === 1 ? { r: 4, fill: s.color, stroke: 'var(--bg)', strokeWidth: 2 } : false}
                activeDot={{ r: 5, fill: s.color, stroke: 'var(--bg)', strokeWidth: 2 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
