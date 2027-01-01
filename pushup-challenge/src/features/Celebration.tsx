import confetti from 'canvas-confetti'
import { Trophy } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { buttonClass, num, plural } from '@/components/ui'
import { CHALLENGE_END, targetFor, type Stats } from '@/lib/challenge'
import type { ISODate } from '@/lib/dates'

interface Props { date: ISODate; reps: number; stats: Stats; unlocked: string[]; onClose: () => void }

/** The one loud moment in the app: the whole screen turns lime. */
export function Celebration({ date, reps, stats, unlocked, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    dialog.current!.showModal()
    // Read the good news first, and don't scroll down to the button.
    title.current!.focus({ preventScroll: true })
    dialog.current!.scrollTop = 0
    const meta = document.querySelector('meta[name=theme-color]')
    const themeColor = meta?.getAttribute('content') ?? null
    meta?.setAttribute('content', '#c8ff00')

    const fire = confetti.create(canvas.current!, { resize: true, disableForReducedMotion: true })
    const burst = (particleCount: number, x: number, angle: number) =>
      void fire({ particleCount, angle, spread: 70, startVelocity: 52, ticks: 260, scalar: 1.15, origin: { x, y: 0.62 }, colors: ['#000000', '#ffffff', '#4c8a00'], shapes: ['square'] })
    const timers = [[620, 70, 0.5, 90], [900, 45, 0, 60], [1050, 45, 1, 120]].map(([ms, n, x, a]) => setTimeout(() => burst(n!, x!, a!), ms))
    return () => {
      timers.forEach(clearTimeout)
      fire.reset()
      if (themeColor) meta?.setAttribute('content', themeColor)
    }
  }, [])

  const facts = [
    { label: 'push-ups today', value: num(reps) },
    { label: 'day streak', value: num(stats.currentStreak) },
    { label: stats.completedDays === 1 ? 'day completed' : 'days completed', value: num(stats.completedDays) },
    { label: 'push-ups in total', value: num(stats.totalReps) },
  ]
  const last = date === CHALLENGE_END

  return (
    <dialog ref={dialog} aria-labelledby="celebration-title" aria-describedby="celebration-text" onCancel={(e) => { e.preventDefault(); onClose() }}
      className="flood fixed inset-0 size-full overflow-y-auto bg-accent text-black backdrop:bg-transparent">
      <div className="status-bar-backdrop always" />
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 size-full" />
      <div className="relative mx-auto flex min-h-full max-w-xl flex-col items-center justify-center gap-7 compact:gap-4 px-[max(1.5rem,var(--sal),var(--sar))] pt-[calc(var(--sat)+1.5rem)] pb-[calc(var(--sab)+1.5rem)] text-center short:max-w-4xl short:flex-row short:gap-10 short:text-left">
        <div className="check-disc grid size-32 shrink-0 place-items-center rounded-full bg-black sm:size-40 compact:size-22! short:size-28">
          <svg viewBox="0 0 64 64" className="size-3/5" fill="none" aria-hidden>
            <path className="check-path" pathLength="1" d="M12 34 26 48 53 17" stroke="#c8ff00" strokeWidth="9" />
          </svg>
        </div>
        <div className="w-full">
          <h2 id="celebration-title" ref={title} tabIndex={-1} className="land display text-[clamp(4rem,21vw,8rem)] text-balance outline-none compact:text-[clamp(3.5rem,19vw,5.5rem)] short:text-6xl" style={{ '--delay': '760ms' } as React.CSSProperties}>GOAL COMPLETED!</h2>
          <p id="celebration-text" className="land mt-3 text-xl font-semibold" style={{ '--delay': '880ms' } as React.CSSProperties}>
            {last ? 'You did it. The whole year is behind you.' : 'You did it. Another day conquered.'}
          </p>
          <dl className="land mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t-2 border-black pt-6 compact:mt-5 compact:gap-y-3 compact:pt-4 text-left sm:grid-cols-4 short:mt-4 short:grid-cols-4 short:gap-4 short:pt-4" style={{ '--delay': '1000ms' } as React.CSSProperties}>
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 leading-tight font-medium">{f.label}</dt>
                <dd className="display text-5xl compact:text-4xl short:text-4xl">{f.value}</dd>
              </div>
            ))}
          </dl>
          {unlocked.length > 0 && (
            <p className="land mt-6 flex items-center gap-3 rounded-2xl bg-black px-5 py-4 text-left font-semibold text-white" style={{ '--delay': '1120ms' } as React.CSSProperties}>
              <Trophy size={22} className="shrink-0 text-accent" aria-hidden />
              <span>{unlocked.length === 1 ? 'Achievement unlocked' : 'Achievements unlocked'}: {unlocked.join(', ')}</span>
            </p>
          )}
          <div className="land mt-7 compact:mt-5 flex flex-col items-center gap-3 short:mt-4 short:flex-row" style={{ '--delay': '1200ms' } as React.CSSProperties}>
            <button type="button" onClick={onClose} className={buttonClass({ size: 'lg' }) + ' w-full max-w-72 bg-black! text-white! outline-black!'}>Done</button>
            {!last && <p className="font-medium">Tomorrow: {plural(targetFor(date) + 1, 'push-up')}</p>}
          </div>
        </div>
      </div>
    </dialog>
  )
}
