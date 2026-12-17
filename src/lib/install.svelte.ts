import { notify } from './app.svelte'

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const hiddenKey = 'install-hidden'
const isApple = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

class Install {
  private event = $state.raw<InstallPromptEvent>()
  installed = $state(
    matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true,
  )
  hidden = $state(localStorage.getItem(hiddenKey) === '1')
  readonly steps = !isSecureContext ? 'insecure' : isApple ? 'apple' : 'other'

  constructor() {
    // The browser offers this once, early, so it is kept until the button is pressed.
    addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault()
      this.event = event as InstallPromptEvent
    })
    addEventListener('appinstalled', () => {
      this.event = undefined
      this.installed = true
      notify('Installed. Open it from your home screen.')
    })
  }

  /** Opens the phone's own install window. False when the browser has none, so steps must be shown. */
  async open(): Promise<boolean> {
    const event = this.event
    if (!event) return false
    this.event = undefined // It can be used only once; the browser sends another if needed.
    await event.prompt()
    return true
  }

  hide() {
    this.hidden = true
    localStorage.setItem(hiddenKey, '1')
  }
}

export const install = new Install()
