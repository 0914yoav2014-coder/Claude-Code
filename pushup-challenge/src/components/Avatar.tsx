import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { cx } from './ui'

interface Person { username: string; avatar_path: string | null; external_avatar_url: string | null; background_color: string | null }

export const avatarUrl = (p: Pick<Person, 'avatar_path' | 'external_avatar_url'>) =>
  p.avatar_path ? supabase.storage.from('avatars').getPublicUrl(p.avatar_path).data.publicUrl : p.external_avatar_url

/** Black or white, whichever reads better on `hex`. */
export function inkOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff'
}

/** Decorative: the username is always written next to it. */
export function Avatar({ person, size = 44, className }: { person: Person; size?: number; className?: string }) {
  const url = avatarUrl(person)
  const [failed, setFailed] = useState<string | null>(null)
  const bg = person.background_color
  return (
    <span aria-hidden className={cx('grid shrink-0 place-items-center overflow-hidden rounded-full', !bg && 'bg-raised text-ink', className)}
      style={{ width: size, height: size, ...(bg && { background: bg, color: inkOn(bg) }) }}>
      {url && failed !== url
        ? <img src={url} alt="" width={size} height={size} referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailed(url)} />
        : <span className="display pt-[0.06em] uppercase" style={{ fontSize: size * 0.52 }}>{person.username[0]}</span>}
    </span>
  )
}
