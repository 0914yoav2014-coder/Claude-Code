/** Calendar dates as `YYYY-MM-DD` strings. They sort correctly and carry no time zone. */
export type ISODate = string

const DAY_MS = 86_400_000

const toUTC = (date: ISODate) => Date.parse(`${date}T00:00:00Z`)
const fromUTC = (ms: number): ISODate => new Date(ms).toISOString().slice(0, 10)

export const addDays = (date: ISODate, days: number): ISODate => fromUTC(toUTC(date) + days * DAY_MS)

/** Whole days from `a` to `b`. */
export const daysBetween = (a: ISODate, b: ISODate): number => Math.round((toUTC(b) - toUTC(a)) / DAY_MS)

/** 0 = Sunday. */
export const weekday = (date: ISODate): number => new Date(toUTC(date)).getUTCDay()

/** The calendar date on this device right now. */
export function localToday(now = new Date()): ISODate {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const formatters = new Map<string, Intl.DateTimeFormat>()
export function formatDate(date: ISODate, options: Intl.DateTimeFormatOptions): string {
  const key = JSON.stringify(options)
  let f = formatters.get(key)
  if (!f) formatters.set(key, (f = new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' })))
  return f.format(toUTC(date))
}

export const longDate = (d: ISODate) => formatDate(d, { weekday: 'long', month: 'long', day: 'numeric' })
export const shortDate = (d: ISODate) => formatDate(d, { month: 'short', day: 'numeric' })

export const MONTHS = Array.from({ length: 12 }, (_, i) => formatDate(`2027-${String(i + 1).padStart(2, '0')}-01`, { month: 'long' }))
export const WEEKDAYS = Array.from({ length: 7 }, (_, i) => formatDate(`2027-01-${String(3 + i).padStart(2, '0')}`, { weekday: 'long' }))

/** All dates of a month in 2027. `month` is 0–11. */
export function monthDates(month: number): ISODate[] {
  const length = new Date(Date.UTC(2027, month + 1, 0)).getUTCDate()
  const mm = String(month + 1).padStart(2, '0')
  return Array.from({ length }, (_, i) => `2027-${mm}-${String(i + 1).padStart(2, '0')}`)
}
