import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Copy, RefreshCw, Share } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useUser } from '@/app/auth'
import { useInviteCode } from '@/app/queries'
import { useToast } from '@/app/toast'
import { Button, ConfirmSheet, Field } from '@/components/ui'
import { errorMessage, supabase } from '@/lib/supabase'

/** Accepts a full link or just the code. */
export const parseInvite = (text: string) => text.trim().split(/[/?#]/).filter(Boolean).pop()?.toUpperCase() ?? ''

export function InvitePanel() {
  const { id } = useUser()
  const invite = useInviteCode()
  const client = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const [renewing, setRenewing] = useState(false)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)
  const link = invite.data ? `${location.origin}/invite/${invite.data}` : ''

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      toast('Invite link copied')
    } catch {
      toast("The link couldn't be copied. Select it and copy it yourself.", { kind: 'error' })
    }
  }
  const share = () =>
    navigator.share({ title: 'PushUp Challenge', text: 'Do the 2027 push-up challenge with me: one on day one, 365 on day 365.', url: link })
      .catch((e: Error) => { if (e.name !== 'AbortError') void copy() })
  const renew = useMutation({
    mutationFn: async () => (await supabase.rpc('renew_invite_code').throwOnError()).data,
    onSuccess: (next) => { client.setQueryData([id, 'invite'], next); setRenewing(false); toast('New invite link created') },
    onError: (e) => { setRenewing(false); toast(errorMessage(e), { kind: 'error' }) },
  })
  const canShare = 'share' in navigator

  return (
    <div className="on-surface rounded-3xl bg-surface p-5 sm:p-6">
      <h2 className="text-xl font-bold">Invite friends</h2>
      <p className="mt-1 text-muted">Anyone with your link can join the challenge and become your friend.</p>
      {invite.isError && !link ? (
        <div className="mt-4"><p className="mb-3 text-danger">{errorMessage(invite.error)}</p><Button onClick={() => void invite.refetch()}>Try again</Button></div>
      ) : (
        <>
          <p className="mt-4 rounded-xl bg-raised px-4 py-3 text-base break-all select-all" aria-label="Your invite link">{link || 'Creating your link…'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {canShare && <Button variant="primary" disabled={!link} onClick={() => void share()}><Share size={18} aria-hidden />Share link</Button>}
            <Button variant={canShare ? 'quiet' : 'primary'} disabled={!link} onClick={() => void copy()}><Copy size={18} aria-hidden />Copy link</Button>
            <Button variant="ghost" disabled={!link} onClick={() => setRenewing(true)}><RefreshCw size={18} aria-hidden />New link</Button>
          </div>
        </>
      )}
      <form className="mt-6 border-t border-line pt-5" onSubmit={(e) => {
        e.preventDefault()
        const parsed = parseInvite(code)
        if (!/^[0-9A-Z]{10}$/.test(parsed)) return setCodeError('Paste the whole link, or the 10-character code at the end of it.')
        void navigate(`/invite/${parsed}`)
      }}>
        <div className="flex items-end gap-2">
          <Field className="min-w-0 flex-1" label="Got an invite?" placeholder="Paste a link or code" value={code} error={null} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false}
            onChange={(e) => { setCode(e.target.value); setCodeError(null) }} />
          <Button type="submit" variant="solid" className="h-13" disabled={!code.trim()}>Open</Button>
        </div>
        {codeError && <p role="alert" className="mt-2 text-base text-danger">{codeError}</p>}
      </form>
      {renewing && (
        <ConfirmSheet title="Create a new link?" confirm="Create new link" danger={false} onClose={() => setRenewing(false)} onConfirm={async () => { await renew.mutateAsync().catch(() => {}) }}>
          <p>The link you've shared so far will stop working. Friends you already have stay your friends.</p>
        </ConfirmSheet>
      )}
    </div>
  )
}
