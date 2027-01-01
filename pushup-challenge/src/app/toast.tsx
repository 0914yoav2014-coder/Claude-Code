import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Trophy, X } from 'lucide-react'

type Kind = 'success' | 'error' | 'achievement'
interface Toast { id: number; kind: Kind; text: string; action?: { label: string; run: () => void } }
type Show = (text: string, options?: { kind?: Kind; action?: Toast['action']; sticky?: boolean }) => void

const ToastContext = createContext<Show | null>(null)
const ICONS = { success: CircleCheck, error: CircleAlert, achievement: Trophy }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const show = useCallback<Show>((text, { kind = 'success', action, sticky } = {}) => {
    const id = nextId.current++
    setToasts((t) => [...t.filter((x) => x.text !== text).slice(-2), { id, kind, text, action }])
    if (!sticky) setTimeout(() => dismiss(id), kind === 'error' ? 7000 : 4500)
  }, [dismiss])

  const list = useMemo(() => toasts.map((t) => {
    const Icon = ICONS[t.kind]
    return (
      <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'}
        className="toast pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink py-2 pr-2 pl-4 text-bg shadow-2xl">
        <Icon size={20} className="shrink-0" aria-hidden />
        <p className="flex-1 py-1.5 text-base leading-snug font-medium">{t.text}</p>
        {t.action && (
          <button type="button" className="min-h-11 rounded-full px-3 font-bold underline underline-offset-4"
            onClick={() => { dismiss(t.id); t.action!.run() }}>{t.action.label}</button>
        )}
        <button type="button" aria-label="Dismiss" className="grid size-11 shrink-0 place-items-center rounded-full" onClick={() => dismiss(t.id)}>
          <X size={18} aria-hidden />
        </button>
      </div>
    )
  }), [toasts, dismiss])

  return (
    <ToastContext value={show}>
      {children}
      {/* Open dialogs sit in the browser's top layer, above this. Close a sheet before showing a toast. */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-90 mx-auto flex max-w-md flex-col gap-2 px-4 pt-[calc(var(--sat)+0.75rem)]">{list}</div>
    </ToastContext>
  )
}

export function useToast(): Show {
  const show = use(ToastContext)
  if (!show) throw new Error('useToast needs ToastProvider')
  return show
}
