import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProgressStore, type ProgressRemote, type ServerRecord, type SyncNotice } from '@/lib/progress-store'

/** In-memory database with the same conflict rules as save_daily_progress(). */
class FakeServer implements ProgressRemote {
  rows = new Map<string, ServerRecord & { editedAt: string }>()
  online = true
  calls = 0
  gate: Promise<void> | null = null
  async fetchAll() {
    await this.request()
    return [...this.rows.values()].map(({ date, reps, rest, version }) => ({ date, reps, rest, version }))
  }
  async save(e: Parameters<ProgressRemote['save']>[0]) {
    await this.request()
    if (e.date > '2027-12-31') throw new Error('permanent')
    const cur = this.rows.get(e.date)
    if (!cur && e.baseVersion > 0) return { applied: false, record: null }
    if (cur && cur.version !== e.baseVersion && e.editedAt <= cur.editedAt) return { applied: false, record: { ...cur } }
    const next = { date: e.date, reps: e.reps, rest: e.rest, version: (cur?.version ?? 0) + 1, editedAt: e.editedAt }
    this.rows.set(e.date, next)
    return { applied: true, record: { ...next } }
  }
  private async request() {
    this.calls++
    if (this.gate) await this.gate
    if (!this.online) throw new TypeError('Failed to fetch')
  }
}
class MemoryStorage {
  data = new Map<string, string>()
  getItem = (k: string) => this.data.get(k) ?? null
  setItem = (k: string, v: string) => void this.data.set(k, v)
  removeItem = (k: string) => void this.data.delete(k)
}

const D = '2027-02-10'
let server: FakeServer
const device = (storage = new MemoryStorage()) => {
  const store = new ProgressStore('u1', server, storage, {
    isPermanentError: (e) => (e as Error).message === 'permanent',
    isOffline: (e) => e instanceof TypeError,
  })
  const notices: SyncNotice[] = []
  store.onNotice = (n) => notices.push(n)
  return { store, storage, notices, reps: () => store.getSnapshot().records.get(D)?.reps }
}
beforeEach(() => { vi.useFakeTimers(); server = new FakeServer() })

describe('ProgressStore', () => {
  it('shows an edit at once and sends a burst of edits as one request', async () => {
    const a = device()
    for (let i = 1; i <= 8; i++) a.store.setDay(D, { reps: i })
    expect(a.reps()).toBe(8)
    expect(a.store.getSnapshot().sync).toBe('pending')
    await vi.advanceTimersByTimeAsync(700)
    expect(server.calls).toBe(1)
    expect(server.rows.get(D)?.reps).toBe(8)
    expect(a.store.getSnapshot().sync).toBe('synced')
  })
  it('keeps offline edits through a restart and sends them when back online', async () => {
    const a = device()
    server.online = false
    a.store.setDay(D, { reps: 30 })
    await a.store.flush()
    expect(a.store.getSnapshot().sync).toBe('offline')
    const restarted = device(a.storage)
    expect(restarted.reps()).toBe(30)
    server.online = true
    await restarted.store.sync()
    expect(server.rows.get(D)?.reps).toBe(30)
    expect(restarted.store.getSnapshot().sync).toBe('synced')
  })
  it('does not overwrite newer server data with an older offline edit, and says so', async () => {
    const phone = device(), tablet = device()
    server.online = false
    tablet.store.setDay(D, { reps: 10 }, new Date('2027-02-10T08:00:00Z'))
    server.online = true
    phone.store.setDay(D, { reps: 41 }, new Date('2027-02-10T09:00:00Z'))
    await phone.store.flush()
    await tablet.store.sync()
    expect(server.rows.get(D)?.reps).toBe(41)
    expect(tablet.reps()).toBe(41)
    expect(tablet.notices).toEqual([{ kind: 'newer-kept', date: D }])
  })
  it('keeps an edit made while the previous one is being sent', async () => {
    const a = device()
    let open!: () => void
    server.gate = new Promise((r) => (open = r))
    a.store.setDay(D, { reps: 5 }, new Date('2027-02-10T08:00:00Z'))
    const sending = a.store.flush()
    await Promise.resolve()
    a.store.setDay(D, { reps: 6 }, new Date('2027-02-10T08:00:01Z'))
    open(); server.gate = null
    await sending
    expect(a.reps()).toBe(6)
    await vi.advanceTimersByTimeAsync(1000)
    expect(server.rows.get(D)).toMatchObject({ reps: 6, version: 2 })
  })
  it('drops an edit the server can never accept instead of retrying forever', async () => {
    const a = device()
    a.store.setDay('2028-01-01', { reps: 5 })
    await a.store.flush()
    expect(a.store.getSnapshot().records.size).toBe(0)
    expect(a.notices).toEqual([{ kind: 'rejected', date: '2028-01-01' }])
  })
  it('retries by itself after a failure', async () => {
    const a = device()
    server.online = false
    a.store.setDay(D, { reps: 7 })
    await a.store.flush()
    server.online = true
    await vi.advanceTimersByTimeAsync(31_000)
    expect(server.rows.get(D)?.reps).toBe(7)
  })
  it('does not record anything when nothing changed', () => {
    const a = device()
    a.store.setDay(D, { reps: 0 })
    expect(a.store.getSnapshot().records.size).toBe(0)
  })
  it('forgets cached data on sign-out but keeps unsent edits', async () => {
    const a = device()
    a.store.setDay('2027-02-09', { reps: 40 })
    await a.store.flush()
    a.store.setDay(D, { reps: 9 })
    a.store.dispose(true)
    const next = device(a.storage)
    expect([...next.store.getSnapshot().records.keys()]).toEqual([D])
  })
})
