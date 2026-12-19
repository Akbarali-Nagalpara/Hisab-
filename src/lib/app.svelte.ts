import { calculateBalances, newestFirst } from './calculations'
import { localDate } from './dates'
import type { Entry, EntryType, Ledger, Owner } from './model'
import { deleteEntry, failureMessage, restoreEntries, watchLedger } from './storage'

class AppState {
  /** Undefined only until the first read from the phone finishes. */
  ledger = $state.raw<Ledger>()
  loadFailed = $state(false)
  today = $state(localDate())
  filter = $state<Owner | 'all'>('all')
  typeFilter = $state<EntryType | 'all'>('all')
  /** The name opened in a spending or income list, kept so Back returns to it. */
  openName = $state<string>()
  /** The Month screen's choices, kept while the app is open. No month means the current one. */
  month = $state<string>()
  monthOwner = $state<Owner>('me')
  justSavedId = $state<string>()

  settings = $derived(this.ledger?.settings)
  entries = $derived(newestFirst(this.ledger?.entries ?? []))
  balances = $derived(
    calculateBalances(this.settings ?? { myOpeningPaise: 0, brotherOpeningPaise: 0 }, this.entries),
  )
}

export const app = new AppState()

export function start() {
  const subscription = watchLedger().subscribe({
    next: (ledger) => { app.ledger = ledger },
    error: () => { app.loadFailed = true },
  })
  // The app can stay open past midnight, so keep "today" and "this month" current.
  const refreshToday = () => { app.today = localDate() }
  const timer = setInterval(refreshToday, 30_000)
  document.addEventListener('visibilitychange', refreshToday)
  return () => {
    subscription.unsubscribe()
    clearInterval(timer)
    document.removeEventListener('visibilitychange', refreshToday)
  }
}

export function markSaved(id: string) {
  app.justSavedId = id
  setTimeout(() => { if (app.justSavedId === id) app.justSavedId = undefined }, 1_000)
}

interface Toast { message: string; error?: boolean; undo?: boolean }

export const toast = $state<{ current?: Toast }>({})
let toastTimer: ReturnType<typeof setTimeout> | undefined
let deleted: Entry[] = []

export function closeToast() {
  clearTimeout(toastTimer)
  toast.current = undefined
  deleted = []
}

export function notify(message: string) {
  closeToast()
  toast.current = { message }
  toastTimer = setTimeout(closeToast, 3_000)
}

// Failures stay on screen until they are dismissed.
function notifyFailure(message: string, undo = false) {
  clearTimeout(toastTimer)
  toast.current = { message, error: true, undo }
}

export async function removeEntry(id: string) {
  try {
    const entry = await deleteEntry(id)
    if (!entry) return
    deleted.push(entry)
    clearTimeout(toastTimer)
    toast.current = { message: deleted.length === 1 ? 'Entry deleted' : `${deleted.length} entries deleted`, undo: true }
    toastTimer = setTimeout(closeToast, 8_000)
  } catch (error) {
    notifyFailure(failureMessage(error, 'The entry was not deleted.'), deleted.length > 0)
  }
}

export async function undoDelete() {
  clearTimeout(toastTimer)
  const entries = deleted
  try {
    await restoreEntries(entries)
    if (deleted === entries) closeToast()
  } catch (error) {
    notifyFailure(failureMessage(error, 'The entry was not restored.'), true)
  }
}
