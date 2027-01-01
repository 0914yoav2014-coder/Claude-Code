/** iPadOS reports itself as a Mac, so check for touch as well. */
export const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Opened from the Home Screen or as an installed app. */
export const isStandalone = () => (navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches

interface InstallPromptEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
let installPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e as InstallPromptEvent
  notify()
})
window.addEventListener('appinstalled', () => { installPrompt = null; notify() })

export const install = {
  subscribe: (l: () => void) => { listeners.add(l); return () => void listeners.delete(l) },
  /** 'ios' needs the Share menu; 'prompt' can open the browser's own dialog. */
  getSnapshot: (): 'ios' | 'prompt' | 'none' => (isStandalone() ? 'none' : isIOS ? 'ios' : installPrompt ? 'prompt' : 'none'),
  async prompt() {
    const event = installPrompt
    installPrompt = null
    await event?.prompt()
    notify()
  },
}
