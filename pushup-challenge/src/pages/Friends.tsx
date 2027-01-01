import { Check, ChevronRight, Flame, Lock, Moon } from 'lucide-react'
import { Link } from 'react-router'
import { useLeaderboard } from '@/app/queries'
import { Avatar } from '@/components/Avatar'
import { cx, LoadError, num, PageHeader, plural, Section, Spinner } from '@/components/ui'
import { InvitePanel } from '@/features/InvitePanel'
import { ReceivedReactions } from '@/features/reactions'
import { errorMessage, type LeaderboardRow } from '@/lib/supabase'

export default function Friends() {
  const board = useLeaderboard()
  const friends = board.data?.filter((r) => !r.is_me) ?? []
  return (
    <>
      <PageHeader title="Friends" />
      <div className="mb-6 empty:hidden"><ReceivedReactions /></div>
      <div className="grid *:min-w-0 gap-x-14 gap-y-10 lg:grid-cols-[1fr_24rem]">
        <Section title="Leaderboard" flush>
          {!board.data ? (board.isError ? <LoadError message={errorMessage(board.error)} retry={() => void board.refetch()} /> : <Spinner />) : (
            <>
              <ol>{board.data.map((r) => <Row key={r.user_id} row={r} />)}</ol>
              {friends.length === 0 && <p className="mt-5 text-muted">It's just you so far. Share your link to get some company on the board.</p>}
            </>
          )}
        </Section>
        <div><InvitePanel /></div>
      </div>
    </>
  )
}

export function TodayStatus({ row, className }: { row: LeaderboardRow; className?: string }) {
  if (row.today_target === null) return null
  const reps = row.today_reps !== null ? `${num(row.today_reps)} of ${row.today_target}` : null
  const [Icon, text] =
    row.today_completed === null ? [Lock, 'Today is private'] as const
    : row.today_completed ? [Check, row.today_reps !== null ? `Done with ${num(row.today_reps)}` : 'Done today'] as const
    : row.today_rest ? [Moon, 'Rest day'] as const
    : [null, reps ? `${reps} today` : 'Not done yet today'] as const
  return (
    <span className={cx('flex items-center gap-1.5 text-base', row.today_completed ? 'font-semibold text-mark-text' : 'text-muted', className)}>
      {Icon && <Icon size={16} strokeWidth={row.today_completed ? 3.5 : 2} className="shrink-0" aria-hidden />}{text}
    </span>
  )
}

function Row({ row }: { row: LeaderboardRow }) {
  const body = (
    <>
      <span className={cx('display w-9 shrink-0 pt-1 text-center text-4xl', row.rank === 1 ? 'text-mark-text' : 'text-muted')}>
        {row.rank === null ? '–' : <><span className="sr-only">Rank </span>{row.rank}</>}
      </span>
      <Avatar person={row} size={48} />
      <span className="min-w-0 flex-1">
        <b className="block truncate text-lg leading-tight">{row.username}{row.is_me && <span className="font-medium text-muted"> (you)</span>}</b>
        <TodayStatus row={row} />
        {row.is_visible && (
          <span className="flex flex-wrap items-center gap-x-3 text-base text-muted">
            <span className="flex items-center gap-1"><Flame size={15} aria-hidden />{num(row.current_streak ?? 0)}<span className="sr-only"> day streak</span></span>
            <span>{row.total_reps === null ? 'Push-ups private' : plural(row.total_reps, 'push-up')}</span>
          </span>
        )}
      </span>
      <span className="text-right">
        {row.is_visible
          ? <><span className="display block text-4xl">{num(row.completed_days ?? 0)}</span><span className="text-sm text-muted">{row.completed_days === 1 ? 'day' : 'days'}</span></>
          : <span className="text-base text-muted">Private</span>}
      </span>
      {row.is_me ? <span className="w-5" /> : <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />}
    </>
  )
  const look = 'flex items-center gap-3 py-4'
  return (
    <li className="border-t border-line first:border-t-0">
      {row.is_me ? <div className={look}>{body}</div> : <Link to={`/friends/${row.user_id}`} className={cx(look, 'active:bg-surface')}>{body}</Link>}
    </li>
  )
}
