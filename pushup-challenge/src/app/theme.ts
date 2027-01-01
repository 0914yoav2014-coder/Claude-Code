import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light' | 'system'
const KEY = 'puc:theme'
const prefersLight = matchMedia('(prefers-color-scheme: light)')

const resolve = (theme: Theme): 'dark' | 'light' => (theme === 'system' ? (prefersLight.matches ? 'light' : 'dark') : theme)

export function storedTheme(): Theme {
  const t = localStorage.getItem(KEY)
  return t === 'light' || t === 'system' ? t : 'dark'
}

const listeners = new Set<() => void>()

export function applyTheme(theme: Theme) {
  localStorage.setItem(KEY, theme)
  const resolved = resolve(theme)
  document.documentElement.dataset.theme = resolved
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', resolved === 'light' ? '#ffffff' : '#000000')
  listeners.forEach((l) => l())
}
prefersLight.addEventListener('change', () => applyTheme(storedTheme()))

/** The theme on screen right now, for canvases and charts that can't use CSS variables. */
export const useResolvedTheme = () =>
  useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l) },
    () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'),
  )
