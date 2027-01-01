import { useQueryClient } from '@tanstack/react-query'
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { useUser } from './auth'
import { useAchievementList, useSettings } from './queries'
import { useToast } from './toast'
import { Celebration } from '@/features/Celebration'
import { computeStats, dayStatus, evaluateAchievements, type AchievementRule, type DayRecord, type Records, type Stats } from '@/lib/challenge'
import { localToday, shortDate, type ISODate } from '@/lib/dates'
import { ProgressStore, type ProgressRemote, type ServerRecord, type SyncState } from '@/lib/progress-store'
import { assertOnline, isNetworkError, supabase } from '@/lib/supabase'

interface Row { record_date: string; completed_reps: number; is_rest_day: boolean; version: number }
const toRecord = (r: Row): ServerRecord => ({ date: r.record_date, reps: r.completed_reps, rest: r.is_rest_day, version: r.version })

const remote: ProgressRemote = {
  async fetchAll() {
    assertOnline()
    const { data } = await supabase.from('daily_progress').select('record_date, completed_reps, is_rest_day, version').order('record_date').throwOnError()
    return data.map(toRecord)
  },
  async save(edit) {
    assertOnline()
    const age = (new Date().getTime() - Date.parse(edit.editedAt)) / 1000
    const { data } = await supabase
      .rpc('save_daily_progress', {
        p_date: edit.date, p_reps: edit.reps, p_is_rest_day: edit.rest, p_base_version: edit.baseVersion, p_age_seconds: age,
      })
      .throwOnError()
    const { applied, record } = data as unknown as { applied: boolean; record: Row | null }
    return { applied, record: record && toRecord(record) }
  },
}

interface ProgressValue {
  today: ISODate
  records: Records
  stats: Stats
  ready: boolean
  syncState: SyncState
  /** Records push-ups or a rest mark for a day. Shows up everywhere at once and syncs in the background. */
  record: (date: ISODate, patch: Partial<Pick<DayRecord, 'reps' | 'rest'>>) => void
  sync: () => Promise<void>
  flush: () => Promise<boolean>
  clear: () => Promise<void>
}
const ProgressContext = createContext<ProgressValue | null>(null)

/** Today's date on this device. Rolls over at midnight and whenever the app comes back to the front. */
function useToday(): ISODate {
  const [today, setToday] = useState(() => localToday())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const check = () => {
      setToday(localToday())
      clearTimeout(timer)
      const now = new Date()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = setTimeout(check, midnight.getTime() - now.getTime() + 50)
    }
    check()
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}

const SETTLE_MS = 900
const unlockedIds = (rules: readonly AchievementRule[], records: Records, today: ISODate) =>
  new Set([...evaluateAchievements(rules, records, today)].filter(([, s]) => s.unlockedOn).map(([id]) => id))

export function ProgressProvider({ children }: { children: ReactNode }) {
  const user = useUser()
  const today = useToday()
  const toast = useToast()
  const client = useQueryClient()
  const settings = useSettings().data
  const achievements = useAchievementList().data
  const [celebration, setCelebration] = useState<{ date: ISODate; unlocked: string[] } | null>(null)

  const store = useMemo(
    () => new ProgressStore(user.id, remote, localStorage, {
      isOffline: isNetworkError,
      isPermanentError: (e) => ['22023', '23514', '22008'].includes((e as { code?: string }).code ?? ''),
    }),
    [user.id],
  )
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)

  useEffect(() => {
    store.onNotice = ({ kind, date }) =>
      toast(kind === 'newer-kept'
        ? `${shortDate(date)}: a newer entry from another device was kept.`
        : `${shortDate(date)} couldn't be saved. Check the date on this device.`, { kind: 'error' })
    store.onSaved = () => {
      void client.invalidateQueries({ queryKey: [user.id, 'unlocked'] })
      void client.invalidateQueries({ queryKey: [user.id, 'leaderboard'] })
    }
  }, [store, toast, client, user.id])

  useEffect(() => {
    void store.sync()
    const onVisibility = () => void (document.visibilityState === 'visible' ? store.sync() : store.flush())
    const onOnline = () => void store.sync()
    const onStorage = (e: StorageEvent) => { if (e.key?.startsWith(`puc:${user.id}:`)) store.reloadFromStorage() }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('online', onOnline)
    window.addEventListener('storage', onStorage)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('storage', onStorage)
    }
  }, [store, user.id])

  // Celebrate once the numbers settle, not on every tap: compare the state before a burst of
  // edits with the state after it. Changes that arrive from the server never celebrate.
  const settled = useRef<Records>(snapshot.records)
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latest = useRef({ settings, achievements, today })
  useEffect(() => { latest.current = { settings, achievements, today } })
  useEffect(() => { if (!settleTimer.current) settled.current = snapshot.records }, [snapshot.records])
  useEffect(() => () => clearTimeout(settleTimer.current), [])

  const settle = useCallback(() => {
    settleTimer.current = undefined
    const before = settled.current
    const after = store.getSnapshot().records
    settled.current = after
    const { settings, achievements, today } = latest.current
    let unlocked: string[] = []
    if (settings?.show_achievements && settings.achievement_notifications && achievements) {
      const rules = achievements as (AchievementRule & { name: string })[]
      const had = unlockedIds(rules, before, today)
      const has = unlockedIds(rules, after, today)
      unlocked = rules.filter((a) => has.has(a.id) && !had.has(a.id)).map((a) => a.name)
    }
    const finishedToday = dayStatus(today, before.get(today), today) !== 'completed' && dayStatus(today, after.get(today), today) === 'completed'
    if (finishedToday && settings?.celebrations !== false) setCelebration({ date: today, unlocked })
    else {
      if (finishedToday) toast('Goal completed!')
      for (const name of unlocked) toast(`Achievement unlocked: ${name}`, { kind: 'achievement' })
    }
  }, [store, toast])

  const record = useCallback<ProgressValue['record']>((date, patch) => {
    store.setDay(date, patch)
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(settle, SETTLE_MS)
  }, [store, settle])

  const stats = useMemo(() => computeStats(snapshot.records, today), [snapshot.records, today])
  const value = useMemo<ProgressValue>(
    () => ({ today, records: snapshot.records, stats, ready: snapshot.ready, syncState: snapshot.sync, record, sync: store.sync, flush: store.flush, clear: store.clear }),
    [today, snapshot, stats, record, store],
  )
  return (
    <ProgressContext value={value}>
      {children}
      {celebration && <Celebration {...celebration} stats={stats} reps={snapshot.records.get(celebration.date)?.reps ?? 0} onClose={() => setCelebration(null)} />}
    </ProgressContext>
  )
}

export function useProgress(): ProgressValue {
  const value = use(ProgressContext)
  if (!value) throw new Error('useProgress needs ProgressProvider')
  return value
}
