import { useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useUser } from '@/app/auth'
import { useProgress } from '@/app/progress'
import { useFriendDays, useLeaderboard, useSettings } from '@/app/queries'
import { useToast } from '@/app/toast'
import { Avatar, inkOn } from '@/components/Avatar'
import { Button, buttonClass, ConfirmSheet, IconButton, LoadError, num, Section, Spinner } from '@/components/ui'
import { MonthCalendar } from '@/features/MonthCalendar'
import { ReactionPicker } from '@/features/reactions'
import { dateOfDay, dayNumber, isCompleted, lastStartedDay, type DayRecord } from '@/lib/challenge'
import { monthDates, MONTHS, shortDate } from '@/lib/dates'
import { errorMessage, supabase, type LeaderboardRow } from '@/lib/supabase'
import { TodayStatus } from './Friends'

const CumulativeLines = lazy(() => import('@/features/charts').then((m) => ({ default: m.CumulativeLines })))

export default function Friend() {
  const { id = '' } = useParams()
  const board = useLeaderboard()
  const friend = board.data?.find((r) => r.user_id === id && !r.is_me)
  const me = board.data?.find((r) => r.is_me)
  if (!board.data) return board.isError ? <LoadError message={errorMessage(board.error)} retry={() => void board.refetch()} /> : <Spinner />
  if (!friend || !me) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-bold">This person isn't in your friends</h1>
        <p className="mt-2 text-muted">They may have removed you or closed their account.</p>
        <Link to="/friends" className={buttonClass({ variant: 'primary' }) + ' mt-6'}>Back to friends</Link>
      </div>
    )
  }
  return <FriendView friend={friend} me={me} />
}

function FriendView({ friend, me }: { friend: LeaderboardRow; me: LeaderboardRow }) {
  const { id: userId } = useUser()
  const { records, stats, today } = useProgress()
  const weekStartsOn = useSettings().data?.week_starts_on ?? 1
  const days = useFriendDays(friend.user_id, friend.shares_history)
  const client = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const last = lastStartedDay(today)
  const [month, setMonth] = useState(last ? Number(last.slice(5, 7)) - 1 : 0)
  const [removing, setRemoving] = useState(false)

  // When push-up counts are private, a completed day is drawn as exactly its goal; no number is shown.
  const theirs = useMemo(() => new Map<string, DayRecord>((days.data ?? []).map((d) => [d.record_date, {
    date: d.record_date, rest: d.is_rest_day, reps: d.completed_reps ?? (d.is_completed ? dayNumber(d.record_date) : 0),
  }])), [days.data])

  const lines = useMemo(() => {
    if (!last) return []
    let mine = 0, other = 0
    return Array.from({ length: dayNumber(last) }, (_, i) => {
      const date = dateOfDay(i + 1)
      if (isCompleted(records.get(date))) mine++
      if (isCompleted(theirs.get(date))) other++
      return { x: i + 1, me: mine, friend: other }
    })
  }, [last, records, theirs])

  const remove = async () => {
    const { error } = await supabase.rpc('remove_friend', { p_friend: friend.user_id })
    setRemoving(false)
    if (error) return toast(errorMessage(error), { kind: 'error' })
    void client.invalidateQueries({ queryKey: [userId, 'invite'] })
    await client.invalidateQueries({ queryKey: [userId, 'leaderboard'] })
    toast(`${friend.username} was removed`)
    void navigate('/friends', { replace: true })
  }

  const bg = friend.background_color
  const compare: [string, number | null, number | null][] = [
    ['days completed', stats.completedDays, friend.completed_days],
    ['day streak', stats.currentStreak, friend.current_streak],
    ['push-ups', stats.totalReps, friend.total_reps],
  ]
  return (
    <>
      <div className="-mx-[max(1.25rem,var(--sal),var(--sar))] -mt-[calc(var(--sat)+1rem)] mb-8 px-[max(1.25rem,var(--sal),var(--sar))] pt-[calc(var(--sat)+1rem)] pb-7 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-0 lg:rounded-3xl lg:px-8 lg:pt-6 short:mx-0 short:mt-0 short:rounded-3xl short:px-6 short:pt-4"
        style={bg ? { background: bg, color: inkOn(bg) } : { background: 'var(--surface)' }}>
        <Link to="/friends" aria-label="Back to friends" className="-ml-3 grid size-11 place-items-center rounded-full"><ChevronLeft size={26} aria-hidden /></Link>
        <div className="mt-2 flex items-center gap-4">
          <Avatar person={friend} size={84} className="border-4 border-current bg-black! text-white!" />
          <div className="min-w-0">
            <h1 className="display text-5xl break-all">{friend.username}</h1>
            <TodayStatus row={friend} className={bg ? 'mt-2 text-current!' : 'mt-2'} />
          </div>
        </div>
      </div>

      <div className="grid *:min-w-0 gap-x-14 gap-y-12 lg:grid-cols-2 short:grid-cols-2 short:gap-x-8">
        <Section title="Cheer them on" flush><ReactionPicker friendId={friend.user_id} username={friend.username} /></Section>
        <Section title="You and them" flush>
          {friend.is_visible ? (
            <table className="w-full tabular-nums">
              <thead><tr className="text-left text-muted"><td /><th scope="col" className="w-1/4 pb-2 text-right font-semibold">You</th><th scope="col" className="w-1/3 truncate pb-2 pl-3 text-right font-semibold">{friend.username}</th></tr></thead>
              <tbody>
                {compare.map(([label, mine, other]) => (
                  <tr key={label} className="border-t border-line">
                    <th scope="row" className="py-3 text-left font-medium">{label}</th>
                    {[mine, other].map((v, i) => <td key={i} className={`py-3 text-right text-xl ${v !== null && v > (([mine, other][1 - i]) ?? -1) ? 'font-extrabold text-mark-text' : 'font-semibold'}`}>{v === null ? <span className="text-base font-medium text-muted">Private</span> : num(v)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-muted">{friend.username} keeps their statistics private.</p>}
        </Section>
      </div>

      {friend.shares_history ? (
        <>
          {last && me.today_target !== null && (
            <Section title="Days completed over time">
              {days.data ? (
                <Suspense fallback={<div className="h-72" />}>
                  <CumulativeLines label={`Days completed, you and ${friend.username}`} data={lines} xLabel={(x) => shortDate(dateOfDay(x))} xFormat={(x) => shortDate(dateOfDay(x))}
                    series={[{ key: 'me', name: 'You', color: 'var(--mark)' }, { key: 'friend', name: friend.username, color: 'var(--friend)' }]} />
                </Suspense>
              ) : days.isError ? <LoadError message={errorMessage(days.error)} retry={() => void days.refetch()} /> : <Spinner />}
            </Section>
          )}
          <Section title={`Their ${MONTHS[month]}`} aside={
            <div className="-mr-2 flex short:mr-0">
              <IconButton label="Previous month" disabled={month === 0} onClick={() => setMonth(month - 1)}><ChevronLeft size={24} aria-hidden /></IconButton>
              <IconButton label="Next month" disabled={month === 11} onClick={() => setMonth(month + 1)}><ChevronRight size={24} aria-hidden /></IconButton>
            </div>}>
            <div className="max-w-md"><MonthCalendar month={month} records={theirs} today={today} weekStartsOn={weekStartsOn} /></div>
            {days.data && <p className="mt-4 text-muted">{monthDates(month).filter((d) => isCompleted(theirs.get(d))).length} days completed this month. You completed {monthDates(month).filter((d) => isCompleted(records.get(d))).length}.</p>}
          </Section>
        </>
      ) : <p className="mt-12 text-muted">{friend.username} keeps their daily history private.</p>}

      <div className="mt-14 border-t border-line pt-6"><Button variant="ghost" className="-ml-5 text-danger!" onClick={() => setRemoving(true)}>Remove friend</Button></div>
      {removing && (
        <ConfirmSheet title={`Remove ${friend.username}?`} confirm="Remove friend" onConfirm={remove} onClose={() => setRemoving(false)}>
          <p>You'll disappear from each other's leaderboards. Your invite link is replaced as well, so the old one can't be used to come back.</p>
        </ConfirmSheet>
      )}
    </>
  )
}
