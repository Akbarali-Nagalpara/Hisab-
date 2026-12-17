import { isLocalDate, localDate } from './dates'
import type { Backup, Entry, Settings } from './model'
import { isPaise, moneyInput } from './money'

// 'IncomeTracker' was the app's first name. It stays in the file format so older backups still import.
export function createBackup(settings: Settings, entries: Entry[]): Backup {
  return { app: 'IncomeTracker', version: 1, exportedAt: new Date().toISOString(), settings, entries }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isTimestamp = (value: unknown): value is string =>
  typeof value === 'string' && Number.isFinite(Date.parse(value))

function readEntry(value: unknown): Entry | undefined {
  if (!isObject(value)) return
  const { id, owner, type, amountPaise, date, note, createdAt, updatedAt } = value
  if (typeof id !== 'string' || !id) return
  if (owner !== 'me' && owner !== 'brother') return
  if (type !== 'in' && type !== 'out') return
  if (!isPaise(amountPaise) || !isLocalDate(date) || typeof note !== 'string') return
  if (!isTimestamp(createdAt) || !isTimestamp(updatedAt)) return
  return { id, owner, type, amountPaise, date, note, createdAt, updatedAt }
}

/** Reads a backup file, throwing a readable message unless every part of it is valid. */
export function parseBackup(text: string): Backup {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('This file is not a valid backup. Nothing was changed.')
  }
  if (!isObject(data) || data.app !== 'IncomeTracker' || !isObject(data.settings) || !Array.isArray(data.entries)) {
    throw new Error('This file is not a Hisab backup. Nothing was changed.')
  }
  if (data.version !== 1) throw new Error('This backup is from a different version of the app. Nothing was changed.')

  const { myOpeningPaise, brotherOpeningPaise, lastMatchedAt } = data.settings
  if (
    !isPaise(myOpeningPaise, true) || !isPaise(brotherOpeningPaise, true) ||
    (lastMatchedAt !== null && !isLocalDate(lastMatchedAt)) || !isTimestamp(data.exportedAt)
  ) {
    throw new Error('The starting balances in this backup are damaged. Nothing was changed.')
  }

  const ids = new Set<string>()
  const entries = data.entries.map((value, index) => {
    const entry = readEntry(value)
    if (!entry || ids.has(entry.id)) {
      throw new Error(`Entry ${index + 1} in this backup is damaged. Nothing was changed.`)
    }
    ids.add(entry.id)
    return entry
  })
  return {
    app: 'IncomeTracker', version: 1, exportedAt: data.exportedAt,
    settings: { myOpeningPaise, brotherOpeningPaise, lastMatchedAt }, entries,
  }
}

function csvCell(value: string): string {
  // A leading apostrophe stops spreadsheets from running a note as a formula.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function createCsv(entries: readonly Entry[]): string {
  const rows = entries.map(({ date, owner, type, amountPaise, note }) => [
    date, owner === 'me' ? 'Me' : 'Brother', type === 'in' ? 'Money in' : 'Money out', moneyInput(amountPaise), csvCell(note),
  ].join(','))
  // The byte order mark lets Excel read non-English notes correctly.
  return `\uFEFF${['Date,Owner,Type,Amount (INR),Note', ...rows].join('\r\n')}\r\n`
}

export function download(content: string, type: string, extension: 'json' | 'csv') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = `hisab-${localDate()}.${extension}`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
