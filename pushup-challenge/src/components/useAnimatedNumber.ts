import { useEffect, useRef, useState } from 'react'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

/** Eases towards `target`. Drives SVG attributes directly, which Safari animates more reliably than CSS inside masks. */
export function useAnimatedNumber(target: number, duration = 650): number {
  const [value, setValue] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (from === target) return
    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const t = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / duration))
      current.current = t === 1 ? target : from + (target - from) * (1 - (1 - t) ** 4)
      setValue(current.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])
  return value
}
