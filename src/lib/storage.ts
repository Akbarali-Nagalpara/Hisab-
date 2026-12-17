import Dexie, { liveQuery, type EntityTable } from 'dexie'
import { bankDifference, calculateBalances } from './calculations'
import { localDate } from './dates'
import type { Backup, Entry, Ledger, Settings } from './model'

type SettingsRow = Settings & { id: 'ledger' }

/** An error whose message is written for the person using the app. */
export class LedgerError extends Error {}

export function failureMessage(error: unknown, action: string): string {
  if (error instanceof LedgerError) return error.message
  const { name, inner } = (error ?? {}) as { name?: string; inner?: { name?: string } }
  if (name === 'QuotaExceededError' || inner?.name === 'QuotaExceededError') {
    return `${action} Your phone is out of storage. Free some space and try again.`
  }
  return `${action} Please try again.`
}

// Keep this first name: renaming the database would hide everything already saved.
const db = new Dexie('IncomeTracker', { chromeTransactionDurability: 'strict' }) as Dexie & {
  entries: EntityTable<Entry, 'id'>
  settings: EntityTable<SettingsRow, 'id'>
}

db.version(1).stores({ entries: 'id', settings: 'id' })

export async function readLedger(): Promise<Ledger> {
  return db.transaction('r', db.settings, db.entries, async () => {
    const row = await db.settings.get('ledger')
    const settings = row && {
      myOpeningPaise: row.myOpeningPaise,
      brotherOpeningPaise: row.brotherOpeningPaise,
      lastMatchedAt: row.lastMatchedAt,
    }
    return { settings, entries: await db.entries.toArray() }
  })
}

export const watchLedger = () => liveQuery(readLedger)

export async function saveOpening(myOpeningPaise: number, brotherOpeningPaise: number) {
  await db.transaction('rw', db.settings, async () => {
    const existing = await db.settings.get('ledger')
    await db.settings.put({
      id: 'ledger', myOpeningPaise, brotherOpeningPaise, lastMatchedAt: existing?.lastMatchedAt ?? null,
    })
  })
}

export type EntryFields = Pick<Entry, 'owner' | 'type' | 'amountPaise' | 'date' | 'note'>

export const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

export async function saveEntry(id: string, fields: EntryFields, isNew: boolean) {
  const now = new Date().toISOString()
  await db.transaction('rw', db.entries, async () => {
    if (isNew) await db.entries.add({ ...fields, id, createdAt: now, updatedAt: now })
    else if (!(await db.entries.update(id, { ...fields, updatedAt: now }))) {
      throw new LedgerError('This entry was deleted, so it could not be changed.')
    }
  })
}

export async function deleteEntry(id: string): Promise<Entry | undefined> {
  return db.transaction('rw', db.entries, async () => {
    const entry = await db.entries.get(id)
    if (entry) await db.entries.delete(id)
    return entry
  })
}

export async function restoreEntries(entries: Entry[]) {
  await db.transaction('rw', db.entries, () => db.entries.bulkPut(entries))
}

export async function matchBank(paise: number): Promise<bigint> {
  return db.transaction('rw', db.settings, db.entries, async () => {
    const settings = await db.settings.get('ledger')
    if (!settings) throw new LedgerError('Starting balances are missing.')
    const { total } = calculateBalances(settings, await db.entries.toArray())
    const difference = bankDifference(paise, total)
    if (difference === 0n) await db.settings.update('ledger', { lastMatchedAt: localDate() })
    return difference
  })
}

export async function importBackup(backup: Backup) {
  await db.transaction('rw', db.entries, db.settings, async () => {
    await db.entries.clear()
    await db.entries.bulkAdd(backup.entries)
    await db.settings.put({ ...backup.settings, id: 'ledger' })
  })
}

export function requestPersistence() {
  if (navigator.storage?.persist) void navigator.storage.persist().catch(() => {})
}
