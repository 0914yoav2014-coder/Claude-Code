import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Field } from './ui'

export const cleanUsername = (text: string) => text.toLowerCase().replace(/[\s-]+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 20)
export type UsernameState = 'short' | 'checking' | 'free' | 'taken' | 'same' | 'unknown'

/** Checks availability while typing. The unique constraint in the database has the final say. */
export function useUsernameCheck(name: string, current?: string): UsernameState {
  const [result, setResult] = useState<{ name: string; state: UsernameState } | null>(null)
  const local: UsernameState | null = name === current ? 'same' : name.length < 3 ? 'short' : null
  useEffect(() => {
    if (local) return
    let stale = false
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc('is_username_available', { p_username: name })
      if (!stale) setResult({ name, state: error ? 'unknown' : data ? 'free' : 'taken' })
    }, 350)
    return () => { stale = true; clearTimeout(timer) }
  }, [name, local])
  return local ?? (result?.name === name ? result.state : 'checking')
}

export function UsernameField({ value, onChange, state }: { value: string; onChange: (v: string) => void; state: UsernameState }) {
  const hint = { short: 'At least 3 characters: letters, numbers and _', checking: 'Checking…', free: `${value} is available`, taken: '', same: 'This is your current username', unknown: "Couldn't check whether it's free. You can still try to save it." }[state]
  return (
    <Field label="Username" value={value} onChange={(e) => onChange(cleanUsername(e.target.value))} hint={hint} error={state === 'taken' ? 'That username is taken. Try another.' : null}
      autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={20} enterKeyHint="done" />
  )
}
