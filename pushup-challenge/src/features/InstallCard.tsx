import { Share, SquarePlus, X } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { Logo } from '@/components/Logo'
import { Button, IconButton, Sheet } from '@/components/ui'
import { install } from '@/lib/platform'

export const useInstallMode = () => useSyncExternalStore(install.subscribe, install.getSnapshot)

export function InstallSteps({ onClose }: { onClose: () => void }) {
  const steps = [
    { icon: Share, text: <>Tap <b>Share</b> in Safari's toolbar. On newer versions it's inside the <b>•••</b> menu.</> },
    { icon: SquarePlus, text: <>Scroll down and choose <b>Add to Home Screen</b>.</> },
    { icon: null, text: <>Tap <b>Add</b>, then open PushUp from your Home Screen and sign in there.</> },
  ]
  return (
    <Sheet title="Add to your Home Screen" onClose={onClose}>
      <ol className="space-y-1">
        {steps.map(({ icon: Icon, text }, i) => (
          <li key={i} className="flex items-center gap-4 py-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-raised">{Icon ? <Icon size={24} aria-hidden /> : <Logo size={28} />}</span>
            <span className="leading-snug">{text}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-base text-muted">The app then opens full screen and can send you daily reminders.</p>
      <Button variant="primary" size="lg" wide className="mt-6" onClick={onClose}>Got it</Button>
    </Sheet>
  )
}

const DISMISSED = 'puc:install-dismissed'

export function InstallCard() {
  const mode = useInstallMode()
  const [hidden, setHidden] = useState(() => localStorage.getItem(DISMISSED) === '1')
  const [steps, setSteps] = useState(false)
  if (mode === 'none' || hidden) return null
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface py-3 pr-2 pl-4">
      <Logo size={36} />
      <p className="flex-1 text-base leading-snug"><b className="block text-[1.0625rem]">Keep it one tap away</b>Add the app to your Home Screen.</p>
      <Button variant="solid" onClick={() => (mode === 'ios' ? setSteps(true) : void install.prompt())}>{mode === 'ios' ? 'How' : 'Install'}</Button>
      <IconButton label="Dismiss" onClick={() => { localStorage.setItem(DISMISSED, '1'); setHidden(true) }}><X size={18} aria-hidden /></IconButton>
      {steps && <InstallSteps onClose={() => setSteps(false)} />}
    </div>
  )
}
