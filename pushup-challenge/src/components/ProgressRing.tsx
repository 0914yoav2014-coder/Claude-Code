import { useId, type ReactNode } from 'react'
import { useAnimatedNumber } from './useAnimatedNumber'
import { cx } from './ui'

const R = 46
const C = 2 * Math.PI * R

/**
 * The signature of the app: one segment per push-up. Day 1 is a single unbroken ring;
 * by December it is a fine 365-tick dial.
 */
export function ProgressRing({ target, reps, children, stroke = 7, className, label, dimmed }: {
  target: number; reps: number; children?: ReactNode; stroke?: number; className?: string; label: string; dimmed?: boolean
}) {
  const maskId = useId()
  const filled = Math.min(useAnimatedNumber(Math.min(reps, target)), target)
  // Lengths are in push-ups: pathLength makes the whole circle exactly `target` long.
  const gap = target === 1 ? 0 : Math.min((1.5 / C) * target, 0.34)
  const segments = {
    cx: 50, cy: 50, r: R, fill: 'none', strokeWidth: stroke, pathLength: target,
    // Day 1 is one unbroken segment. Dashes would leave a hairline where they meet.
    strokeDasharray: target === 1 ? undefined : `${1 - gap} ${gap}`,
    transform: `rotate(${-90 + (gap / 2 / target) * 360} 50 50)`,
  }
  return (
    <div className={cx('@container relative aspect-square', className)} role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(reps, target)} aria-valuetext={`${reps} of ${target}`}>
      <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
        <circle {...segments} stroke="var(--raised)" />
        {filled > 0 && (
          <>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <circle cx="50" cy="50" r={R} fill="none" stroke="#fff" strokeWidth={stroke + 2} pathLength={target} strokeDasharray={`${filled} ${target}`} transform="rotate(-90 50 50)" />
            </mask>
            <circle {...segments} stroke={dimmed ? 'var(--muted)' : 'var(--mark)'} mask={filled < target ? `url(#${maskId})` : undefined} />
          </>
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}
