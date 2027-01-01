import { useState } from 'react'
import { useUser } from '@/app/auth'
import { useUpdateProfile } from '@/app/queries'
import { useToast } from '@/app/toast'
import { Avatar } from '@/components/Avatar'
import { Button, buttonClass, cx } from '@/components/ui'
import { deleteAvatarFile, toSquareJpeg, uploadAvatar } from '@/lib/avatar'
import { errorMessage, type Profile } from '@/lib/supabase'

export function PicturePicker({ profile }: { profile: Profile }) {
  const { id } = useUser()
  const update = useUpdateProfile()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const hasPicture = !!(profile.avatar_path || profile.external_avatar_url)

  const choose = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const image = await toSquareJpeg(file).catch(() => null)
      if (!image) return toast("That file isn't a picture this browser can open. Try a JPEG or PNG.", { kind: 'error' })
      const old = profile.avatar_path
      const path = await uploadAvatar(id, image)
      await update.mutateAsync({ avatar_path: path })
      await deleteAvatarFile(old)
      toast('Picture updated')
    } catch (e) {
      if (!update.isError) toast(errorMessage(e), { kind: 'error' })
    } finally {
      setBusy(false)
    }
  }
  const remove = async () => {
    setBusy(true)
    const old = profile.avatar_path
    await update.mutateAsync({ avatar_path: null, external_avatar_url: null }).then(() => deleteAvatarFile(old)).catch(() => {})
    setBusy(false)
  }
  return (
    <div className="flex items-center gap-5">
      <Avatar person={profile} size={92} className={cx(busy && 'animate-pulse')} />
      <div className="flex flex-wrap gap-2">
        <label className={cx(buttonClass(), 'relative cursor-pointer focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-mark', busy && 'opacity-40')}>
          {hasPicture ? 'Change picture' : 'Add picture'}
          <input type="file" accept="image/*" disabled={busy} className="absolute inset-0 w-full cursor-pointer opacity-0" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        {hasPicture && <Button variant="ghost" disabled={busy} onClick={() => void remove()}>Remove</Button>}
      </div>
    </div>
  )
}
