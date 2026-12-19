import { registerSW } from 'virtual:pwa-register'

const hour = 60 * 60 * 1000

class Update {
  /** A new version is downloaded and waiting for the button to be pressed. */
  ready = $state(false)
  updating = $state(false)
  check = $state<'idle' | 'checking' | 'latest' | 'failed'>('idle')
  private registration?: ServiceWorkerRegistration

  constructor() {
    registerSW({
      immediate: true,
      onNeedRefresh: () => { this.ready = true },
      onRegisteredSW: (_url, registration) => { this.registration = registration },
    })
    // A phone keeps an installed app in memory for days, and the browser itself checks only when a page loads.
    const quietly = () => { if (document.visibilityState === 'visible') void this.look().catch(() => {}) }
    document.addEventListener('visibilitychange', quietly)
    addEventListener('online', quietly)
    setInterval(quietly, hour)
  }

  /** Asks the website for a new version and waits until it is downloaded. */
  private async look() {
    const registration = this.registration
    if (!registration) throw new Error('The app is not saved for offline use yet.')
    await registration.update()
    const worker = registration.installing
    if (worker) {
      await new Promise<void>((resolve, reject) => {
        const settle = () => {
          if (worker.state === 'redundant') reject(new Error('The download failed.'))
          else if (worker.state !== 'installing') resolve()
        }
        worker.addEventListener('statechange', settle)
        settle()
      })
    }
    if (registration.waiting) this.ready = true
  }

  async checkNow() {
    if (this.check === 'checking') return
    this.check = 'checking'
    try {
      await this.look()
      this.check = 'latest'
    } catch {
      this.check = 'failed'
    }
  }

  apply() {
    this.updating = true
    const waiting = this.registration?.waiting
    // Without a waiting version, another window has already switched to it.
    if (!waiting) return location.reload()
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    waiting.postMessage({ type: 'SKIP_WAITING' })
  }
}

export const update = new Update()
