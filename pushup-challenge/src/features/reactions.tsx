import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Flame, Sparkles, ThumbsUp, X, Zap, type LucideIcon } from 'lucide-react'
import { useUser } from '@/app/auth'
import { useToast } from '@/app/toast'
import { Avatar } from '@/components/Avatar'
import { cx, IconButton } from '@/components/ui'
import { errorMessage, supabase } from '@/lib/supabase'

export const REACTIONS: { kind: string; label: string; icon: LucideIcon }[] = [
  { kind: 'great_job', label: 'Great job!', icon: ThumbsUp },
  { kind: 'keep_going', label: 'Keep going!', icon: Zap },
  { kind: 'impressive', label: 'Impressive!', icon: Sparkles },
  { kind: 'lets_go', label: "Let's go!", icon: Flame },
]
const utcToday = () => new Date().toISOString().slice(0, 10)

/** Four fixed cheers. Each can be sent once a day. */
export function ReactionPicker({ friendId, username }: { friendId: string; username: string }) {
  const { id } = useUser()
  const client = useQueryClient()
  const toast = useToast()
  const key = [id, 'sent', friendId]
  const sent = useQuery({
    queryKey: key,
    queryFn: async () => (await supabase.from('reactions').select('kind').eq('sender_id', id).eq('recipient_id', friendId).eq('reaction_date', utcToday()).throwOnError()).data.map((r) => r.kind),
  })
  const send = useMutation({
    mutationFn: async (kind: string) => {
      const { error } = await supabase.from('reactions').insert({ sender_id: id, recipient_id: friendId, kind })
      if (error && error.code !== '23505') throw error // 23505: already sent from another device
    },
    onSuccess: (_d, kind) => client.setQueryData<string[]>(key, (s = []) => [...new Set([...s, kind])]),
    onError: (e) => toast(errorMessage(e), { kind: 'error' }),
  })
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label={`Cheer ${username} on`}>
      {REACTIONS.map(({ kind, label, icon: Icon }) => {
        const done = sent.data?.includes(kind) || (send.isPending && send.variables === kind)
        return (
          <button key={kind} type="button" disabled={done || send.isPending} onClick={() => send.mutate(kind)}
            className={cx('flex min-h-13 items-center justify-center gap-2 rounded-2xl px-3 font-bold transition-[background-color,transform] active:scale-[0.98]', done ? 'bg-accent text-on-accent' : 'bg-raised')}>
            {done ? <Check size={20} aria-hidden /> : <Icon size={20} aria-hidden />}{label}{done && <span className="sr-only">, sent</span>}
          </button>
        )
      })}
    </div>
  )
}

interface Received { id: number; kind: string; sender: { username: string; avatar_path: string | null; external_avatar_url: string | null; background_color: string | null } | null }

/** New cheers from friends, shown until dismissed. */
export function ReceivedReactions() {
  const { id } = useUser()
  const client = useQueryClient()
  const key = [id, 'received']
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => (await supabase.from('reactions')
      .select('id, kind, sender:profiles!reactions_sender_id_fkey(username, avatar_path, external_avatar_url, background_color)')
      .eq('recipient_id', id).is('seen_at', null).order('created_at', { ascending: false }).limit(20).throwOnError()).data as unknown as Received[],
  })
  const dismiss = useMutation({
    mutationFn: async () => { await supabase.from('reactions').update({ seen_at: new Date().toISOString() }).eq('recipient_id', id).is('seen_at', null).throwOnError() },
    onMutate: () => client.setQueryData(key, []),
  })
  const list = data?.filter((r) => r.sender) ?? []
  if (!list.length) return null
  return (
    <section aria-label="Cheers from friends" className="flex items-start gap-2 rounded-2xl bg-surface py-2 pr-1 pl-4">
      <ul className="flex-1 space-y-2 py-1.5">
        {list.map((r) => (
          <li key={r.id} className="flex items-center gap-3">
            <Avatar person={r.sender!} size={32} />
            <p className="leading-tight"><b>{r.sender!.username}</b> {REACTIONS.find((x) => x.kind === r.kind)?.label}</p>
          </li>
        ))}
      </ul>
      <IconButton label="Dismiss cheers" onClick={() => dismiss.mutate()}><X size={18} aria-hidden /></IconButton>
    </section>
  )
}
