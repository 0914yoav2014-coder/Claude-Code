import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Minus, Plus } from 'lucide-react'
import { MAX_REPS } from '@/lib/challenge'
import { cx } from './ui'

const clamp = (n: number) => Math.max(0, Math.min(MAX_REPS, n))

/** Press for one, hold to keep going. */
function useHold(step: () => void) {
  const latest = useRef(step)
  useEffect(() => { latest.current = step })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const held = useRef(false)
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return
      held.current = false
      let delay = 420
      const tick = () => {
        held.current = true
        latest.current()
        delay = Math.max(40, delay * 0.8)
        timer.current = setTimeout(tick, Math.min(delay, 140))
      }
      timer.current = setTimeout(tick, delay)
    },
    onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop,
    onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(),
    // Also covers keyboards and screen readers, which send a click without pointer events.
    onClick: () => { if (!held.current) latest.current(); held.current = false },
  }
}

export function RepStepper({ value, onChange, disabled }: { value: number; onChange: (reps: number) => void; disabled?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null)
  const latest = useRef(value)
  useEffect(() => { latest.current = value }, [value])
  const change = (by: number) => {
    const next = clamp(latest.current + by)
    latest.current = next
    setDraft(null)
    onChange(next)
  }
  const less = useHold(() => change(-1))
  const more = useHold(() => change(1))
  const round = 'grid size-16 shrink-0 place-items-center rounded-full transition-[opacity,transform] active:scale-95 disabled:opacity-30'

  return (
    <div className="flex items-center justify-center gap-4">
      <button type="button" aria-label="One less" disabled={disabled || value <= 0} className={cx(round, 'bg-raised')} {...less}><Minus size={28} strokeWidth={2.75} aria-hidden /></button>
      <label className="relative min-w-0 flex-1 max-w-44">
        <span className="sr-only">Push-ups completed</span>
        <input
          type="text" inputMode="numeric" pattern="[0-9]*" enterKeyHint="done" autoComplete="off" disabled={disabled} maxLength={4}
          value={draft ?? String(value)}
          onFocus={(e) => { setDraft(value ? String(value) : ''); const el = e.currentTarget; requestAnimationFrame(() => el.select()) }}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '')
            setDraft(digits)
            const next = clamp(Number(digits || 0))
            latest.current = next
            onChange(next)
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'ArrowUp') { e.preventDefault(); change(1) }
            if (e.key === 'ArrowDown') { e.preventDefault(); change(-1) }
          }}
          className="display h-16 w-full rounded-2xl bg-(--field) text-center text-[3.25rem]! leading-none! text-ink outline-none focus:ring-3 focus:ring-mark"
        />
      </label>
      <button type="button" aria-label="One more" disabled={disabled || value >= MAX_REPS} className={cx(round, 'bg-accent text-on-accent')} {...more}><Plus size={28} strokeWidth={2.75} aria-hidden /></button>
    </div>
  )
}
