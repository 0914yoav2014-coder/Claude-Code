import type { DayRecord } from './challenge'
import type { ISODate } from './dates'

/**
 * Daily progress with offline support.
 *
 * `server`  – the last known database records, each with its version.
 * `pending` – edits made here that the database has not confirmed yet.
 *
 * The UI always sees server + pending. Edits are written to storage before anything else, then
 * sent in the background. Each carries the version it was based on and the time it was made, and
 * the database decides who wins (see save_daily_progress): a stale offline edit never replaces
 * newer data, and this store then adopts the newer record.
 */
export interface ServerRecord extends DayRecord {
  version: number
}
interface PendingEdit extends DayRecord {
  baseVersion: number
  editedAt: string
}

export type SaveResult = { applied: boolean; record: ServerRecord | null }
export interface ProgressRemote {
  fetchAll(): Promise<ServerRecord[]>
  save(edit: PendingEdit): Promise<SaveResult>
}

export type SyncState = 'synced' | 'pending' | 'offline' | 'error'
export interface ProgressSnapshot {
  records: ReadonlyMap<ISODate, DayRecord>
  /** False until there is something to show: a server response or a cached copy. */
  ready: boolean
  sync: SyncState
}
export type SyncNotice = { kind: 'newer-kept'; date: ISODate } | { kind: 'rejected'; date: ISODate }

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export class ProgressStore {
  private server = new Map<ISODate, ServerRecord>()
  private pending = new Map<ISODate, PendingEdit>()
  private loaded = false
  private failure: 'offline' | 'error' | null = null
  private listeners = new Set<() => void>()
  private snapshot!: ProgressSnapshot
  private queue: Promise<unknown> = Promise.resolve()
  private timer: ReturnType<typeof setTimeout> | undefined
  private readonly userId: string
  private readonly remote: ProgressRemote
  private readonly storage: KV
  private readonly isPermanentError: (e: unknown) => boolean
  private readonly isOffline: (e: unknown) => boolean

  onNotice: (notice: SyncNotice) => void = () => {}
  /** Called after the database accepted at least one edit. */
  onSaved: () => void = () => {}

  constructor(
    userId: string, remote: ProgressRemote, storage: KV,
    checks: { isPermanentError: (e: unknown) => boolean; isOffline: (e: unknown) => boolean },
  ) {
    this.userId = userId
    this.remote = remote
    this.storage = storage
    this.isPermanentError = checks.isPermanentError
    this.isOffline = checks.isOffline
    this.loadFromStorage()
    this.publish()
  }

  private key = (part: 'server' | 'pending') => `puc:${this.userId}:${part}`

  private read<T extends DayRecord>(part: 'server' | 'pending'): Map<ISODate, T> | null {
    try {
      const raw = this.storage.getItem(this.key(part))
      return raw ? new Map((JSON.parse(raw) as T[]).map((r) => [r.date, r])) : null
    } catch {
      return null
    }
  }

  private loadFromStorage() {
    const cached = this.read<ServerRecord>('server')
    if (cached) {
      this.server = cached
      this.loaded = true
    }
    this.pending = this.read<PendingEdit>('pending') ?? new Map()
  }

  private write(part: 'server' | 'pending') {
    try {
      this.storage.setItem(this.key(part), JSON.stringify([...this[part].values()]))
    } catch {
      // Storage full or blocked: the app still works, edits just don't survive a restart.
    }
  }

  private publish() {
    const records = new Map<ISODate, DayRecord>(this.server)
    for (const [date, edit] of this.pending) records.set(date, edit)
    this.snapshot = { records, ready: this.loaded || this.pending.size > 0, sync: this.failure ?? (this.pending.size ? 'pending' : 'synced') }
    for (const listener of this.listeners) listener()
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }
  getSnapshot = () => this.snapshot

  setDay(date: ISODate, patch: Partial<Pick<DayRecord, 'reps' | 'rest'>>, now = new Date()) {
    const current = this.snapshot.records.get(date)
    const next = { date, reps: patch.reps ?? current?.reps ?? 0, rest: patch.rest ?? current?.rest ?? false }
    if (next.reps === (current?.reps ?? 0) && next.rest === (current?.rest ?? false)) return
    this.pending.set(date, { ...next, baseVersion: this.server.get(date)?.version ?? 0, editedAt: now.toISOString() })
    this.write('pending')
    this.publish()
    this.scheduleFlush(600)
  }

  private scheduleFlush(ms: number) {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => void this.flush(), ms)
  }

  /** Network work runs one piece at a time, so a slow refresh can't overwrite a later save. */
  private enqueue<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work)
    this.queue = run.catch(() => {})
    return run
  }

  /** Sends pending edits. Resolves to true when nothing is left. */
  flush = (): Promise<boolean> => {
    clearTimeout(this.timer)
    return this.enqueue(async () => {
      let saved = false
      for (const date of [...this.pending.keys()].sort()) {
        const edit = this.pending.get(date)
        if (!edit) continue
        try {
          const { applied, record } = await this.remote.save(edit)
          this.failure = null
          if (record) this.server.set(date, record)
          else this.server.delete(date)
          const latest = this.pending.get(date)
          if (latest && latest.editedAt !== edit.editedAt) {
            // Changed again while this was in flight; the next round builds on what was just stored.
            this.pending.set(date, { ...latest, baseVersion: record?.version ?? 0 })
            this.scheduleFlush(300)
          } else this.pending.delete(date)
          saved ||= applied
          if (!applied && (record?.reps !== edit.reps || record.rest !== edit.rest)) this.onNotice({ kind: 'newer-kept', date })
        } catch (error) {
          if (this.isPermanentError(error)) {
            this.pending.delete(date)
            this.onNotice({ kind: 'rejected', date })
            continue
          }
          this.failure = this.isOffline(error) ? 'offline' : 'error'
          this.scheduleFlush(30_000)
          break
        }
      }
      if (!this.pending.size) this.failure = null
      this.write('server')
      this.write('pending')
      this.publish()
      if (saved) this.onSaved()
      return this.pending.size === 0
    })
  }

  refresh = (): Promise<void> =>
    this.enqueue(async () => {
      try {
        const rows = await this.remote.fetchAll()
        this.server = new Map(rows.map((r) => [r.date, r]))
        this.loaded = true
        this.failure = null
        this.write('server')
      } catch (error) {
        this.failure = this.isOffline(error) ? 'offline' : 'error'
      }
      this.publish()
    })

  sync = async () => {
    if (this.pending.size) await this.flush()
    await this.refresh()
  }

  /** Picks up edits made in another tab. */
  reloadFromStorage = () => {
    this.loadFromStorage()
    this.publish()
  }

  /** After Reset Challenge. Waits for in-flight work so nothing lands afterwards. */
  clear = () =>
    this.enqueue(async () => {
      clearTimeout(this.timer)
      this.server.clear()
      this.pending.clear()
      this.write('server')
      this.write('pending')
      this.publish()
    })

  /** On sign-out: forget the cached copy, but keep unsent edits for the next sign-in. */
  dispose(forget: boolean) {
    clearTimeout(this.timer)
    this.listeners.clear()
    if (forget) this.storage.removeItem(this.key('server'))
  }
}
