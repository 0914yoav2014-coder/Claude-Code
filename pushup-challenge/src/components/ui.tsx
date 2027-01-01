import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { ChevronLeft, Eye, EyeOff, LoaderCircle, X } from 'lucide-react'
import { Link } from 'react-router'

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')
export const num = (n: number) => n.toLocaleString('en-US')
export const plural = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? '' : 's'}`

// ------------------------------------------------------------------ buttons
const VARIANTS = {
  primary: 'bg-accent text-on-accent active:opacity-80',
  solid: 'bg-ink text-bg active:opacity-80',
  quiet: 'bg-raised text-ink active:opacity-70',
  ghost: 'text-ink active:bg-raised',
  danger: 'bg-danger text-bg active:opacity-80',
}
interface ButtonLook { variant?: keyof typeof VARIANTS; size?: 'md' | 'lg'; wide?: boolean }
export const buttonClass = ({ variant = 'quiet', size = 'md', wide }: ButtonLook = {}) =>
  cx('inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-[opacity,background-color,transform] duration-150 active:scale-[0.98] disabled:opacity-40',
    size === 'lg' ? 'min-h-14 px-8 text-lg' : 'min-h-11 px-5 text-base', wide && 'w-full', VARIANTS[variant])

export function Button({ variant, size, wide, busy, className, children, disabled, ...rest }: ComponentProps<'button'> & ButtonLook & { busy?: boolean }) {
  return (
    <button type="button" {...rest} disabled={disabled || busy} aria-busy={busy || undefined} className={cx(buttonClass({ variant, size, wide }), className)}>
      {busy && <LoaderCircle size={20} className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function IconButton({ label, children, className, ...rest }: ComponentProps<'button'> & { label: string }) {
  return (
    <button type="button" aria-label={label} {...rest}
      className={cx('grid size-11 shrink-0 place-items-center rounded-full transition-colors active:bg-raised disabled:opacity-30', className)}>
      {children}
    </button>
  )
}

// --------------------------------------------------------------- form fields
type FieldProps = Omit<ComponentProps<'input'>, 'id'> & { label: string; hint?: ReactNode; error?: string | null; trailing?: ReactNode }

export function Field({ label, hint, error, trailing, className, ...rest }: FieldProps) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-semibold">{label}</label>
      <div className="relative">
        <input id={id} {...rest} aria-invalid={!!error} aria-describedby={hint || error ? `${id}-note` : undefined}
          className={cx('h-13 w-full min-w-0 appearance-none rounded-xl border-2 bg-(--field) px-4 text-ink outline-none transition-colors placeholder:text-muted focus:border-mark',
            error ? 'border-danger' : 'border-transparent', trailing ? 'pr-14' : '')} />
        {trailing && <div className="absolute inset-y-0 right-1 grid place-items-center">{trailing}</div>}
      </div>
      {(error || hint) && <p id={`${id}-note`} role={error ? 'alert' : undefined} className={cx('mt-2 text-base', error ? 'text-danger' : 'text-muted')}>{error || hint}</p>}
    </div>
  )
}

export function PasswordField(props: Omit<FieldProps, 'type' | 'trailing'>) {
  const [shown, setShown] = useState(false)
  return (
    <Field {...props} type={shown ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false}
      trailing={<IconButton label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)}>{shown ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}</IconButton>} />
  )
}

export function Switch({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: ReactNode; disabled?: boolean }) {
  const id = useId()
  return (
    <div className={cx('flex min-h-15 items-center gap-4 py-3', disabled && 'opacity-50')}>
      <label htmlFor={id} className="flex-1 cursor-pointer">
        <span className="block font-semibold">{label}</span>
        {description && <span className="block text-base leading-snug text-muted">{description}</span>}
      </label>
      <button id={id} type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
        className="-m-2 grid shrink-0 place-items-center p-2">
        <span className={cx('flex h-8 w-13 items-center rounded-full p-1 transition-colors duration-200', checked ? 'bg-accent' : 'bg-raised ring-1 ring-line ring-inset')}>
          <span className={cx('size-6 rounded-full transition-transform duration-200', checked ? 'translate-x-5 bg-black' : 'bg-muted')} />
        </span>
      </button>
    </div>
  )
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-surface p-1">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}
          className={cx('min-h-11 flex-1 rounded-full px-4 font-semibold whitespace-nowrap transition-colors', o.value === value ? 'bg-ink text-bg' : 'text-muted')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ------------------------------------------------------------------ dialogs
/** A bottom sheet on phones, a centred dialog on larger screens. Mount it to open it. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = overflow; dialog.close() }
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="sheet fixed inset-x-0 top-auto bottom-(--keyboard) mx-auto w-full max-w-lg sm:top-0 sm:bottom-0 sm:my-auto sm:h-fit">
      <div className="max-h-[calc(100dvh-var(--sat)-var(--keyboard)-1rem)] overflow-y-auto overscroll-contain on-surface rounded-t-3xl bg-surface px-[max(1.25rem,var(--sal))] pt-3 pb-[calc(var(--sab)+1.25rem)] sm:rounded-3xl sm:px-6 sm:pb-6">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl font-bold">{title}</h2>
          <IconButton label="Close" onClick={onClose} className="-mr-2"><X size={22} aria-hidden /></IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}

interface ConfirmProps { title: string; children: ReactNode; confirm: string; onConfirm: () => Promise<void> | void; onClose: () => void; typed?: string; danger?: boolean }
/** `typed` asks the person to type a word first, for actions that can't be undone. */
export function ConfirmSheet({ title, children, confirm, onConfirm, onClose, typed, danger = true }: ConfirmProps) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const ready = !typed || text.trim().toUpperCase() === typed
  return (
    <Sheet title={title} onClose={onClose}>
      <form onSubmit={async (e) => { e.preventDefault(); if (!ready) return; setBusy(true); try { await onConfirm() } finally { setBusy(false) } }}>
        <div className="space-y-3 text-muted">{children}</div>
        {typed && <Field className="mt-5" label={`Type ${typed} to confirm`} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="characters" autoCorrect="off" />}
        <div className="mt-6 flex gap-3">
          <Button className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" type="submit" variant={danger ? 'danger' : 'primary'} disabled={!ready} busy={busy}>{confirm}</Button>
        </div>
      </form>
    </Sheet>
  )
}

/** Keeps sheets above the iPhone keyboard, which covers the page instead of resizing it. */
export function useKeyboardInset() {
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => {
      const hidden = window.innerHeight - vv.height - vv.offsetTop
      // Ignore small differences (collapsing toolbars) and pinch zoom.
      document.documentElement.style.setProperty('--keyboard', vv.scale === 1 && hidden > 120 ? `${hidden}px` : '0px')
    }
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => { vv.removeEventListener('resize', update); vv.removeEventListener('scroll', update) }
  }, [])
}

// ------------------------------------------------------------------- layout
export function PageHeader({ title, back, children }: { title: string; back?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex min-h-11 items-center gap-2 short:mb-4">
      {back && <Link to={back} aria-label="Back" className="-ml-3 grid size-11 place-items-center rounded-full active:bg-raised"><ChevronLeft size={26} aria-hidden /></Link>}
      <h1 className={cx('display flex-1 pt-1', back ? 'text-4xl' : 'text-5xl')}>{title}</h1>
      {children}
    </header>
  )
}

/** `flush` drops the space above, for sections placed by a grid. */
export function Section({ title, aside, children, flush }: { title: string; aside?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <section className={flush ? undefined : 'mt-12'}>
      <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** A number with its name. Plain type, no box. */
export function Figure({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col-reverse justify-end">
      <dt className="mt-1 text-base leading-tight text-muted">{label}{note && <span className="block">{note}</span>}</dt>
      <dd className="display text-5xl">{value}</dd>
    </div>
  )
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <div role="status" aria-label={label} className="grid min-h-60 place-items-center text-muted"><LoaderCircle size={30} className="animate-spin" aria-hidden /></div>
}

export function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="grid min-h-60 place-items-center text-center">
      <div><p className="mb-4 max-w-sm text-muted">{message}</p><Button onClick={retry}>Try again</Button></div>
    </div>
  )
}
