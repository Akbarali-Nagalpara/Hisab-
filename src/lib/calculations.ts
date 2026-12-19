import { localDate, shiftMonth } from './dates'
import type { Entry, EntryType, Owner, Settings } from './model'
import { money } from './money'

type AmountChange = Pick<Entry, 'owner' | 'type' | 'amountPaise'>
type Opening = Pick<Settings, 'myOpeningPaise' | 'brotherOpeningPaise'>

function signedAmount(entry: AmountChange): bigint {
  const amount = BigInt(entry.amountPaise)
  return entry.type === 'in' ? amount : -amount
}

export function calculateBalances(settings: Opening, entries: readonly AmountChange[]) {
  const owners = {
    me: BigInt(settings.myOpeningPaise),
    brother: BigInt(settings.brotherOpeningPaise),
  }
  for (const entry of entries) owners[entry.owner] += signedAmount(entry)
  return { ...owners, total: owners.me + owners.brother }
}

/** Balances as they would be once `change` is saved, replacing the entry with the same id if it exists. */
export function previewBalances(settings: Opening, entries: readonly Entry[], change: AmountChange, id: string) {
  return calculateBalances(settings, [...entries.filter((entry) => entry.id !== id), change])
}

export function overspendMessages({ me, brother }: { me: bigint; brother: bigint }): string[] {
  const messages: string[] = []
  if (me < 0n) messages.push(`You have used ${money(-me)} of your brother's money.`)
  if (brother < 0n) messages.push(`Your brother has used ${money(-brother)} of your money.`)
  return messages
}

/** One person's money in and out during a month (yyyy-mm). Opening balances are never income. */
export function monthTotals(entries: readonly Entry[], owner: Owner, month: string) {
  let income = 0n
  let spent = 0n
  for (const entry of entries) {
    if (entry.owner !== owner || !entry.date.startsWith(month)) continue
    if (entry.type === 'in') income += BigInt(entry.amountPaise)
    else spent += BigInt(entry.amountPaise)
  }
  return { income, spent, left: income - spent }
}

/** Every month that has entries, newest first, with the total of each year and of everything. */
export function everyMonth(entries: readonly Entry[], owner: Owner) {
  const empty = () => ({ income: 0n, spent: 0n, left: 0n })
  const total = empty()
  const months = new Map<string, ReturnType<typeof empty>>()
  const years = new Map<string, ReturnType<typeof empty>>()
  for (const entry of entries) {
    if (entry.owner !== owner) continue
    const month = entry.date.slice(0, 7)
    const year = entry.date.slice(0, 4)
    if (!months.has(month)) months.set(month, empty())
    if (!years.has(year)) years.set(year, empty())
    for (const sum of [months.get(month)!, years.get(year)!, total]) {
      if (entry.type === 'in') sum.income += BigInt(entry.amountPaise)
      else sum.spent += BigInt(entry.amountPaise)
      sum.left = sum.income - sum.spent
    }
  }
  const sorted = [...months].sort(([a], [b]) => b.localeCompare(a)).map(([month, sums]) => ({ month, ...sums }))
  return {
    total,
    years: [...years].sort(([a], [b]) => b.localeCompare(a)).map(([year, sums]) => ({
      year, ...sums, months: sorted.filter(({ month }) => month.startsWith(year)),
    })),
  }
}

/** Totals for `count` months ending with `last`, oldest first, including months with no entries. */
export function monthlyTrend(entries: readonly Entry[], owner: Owner, last: string, count = 6) {
  return Array.from({ length: count }, (_, index) => {
    const month = shiftMonth(last, index - count + 1)
    return { month, ...monthTotals(entries, owner, month) }
  })
}

/** One person's balance at the end of each day of a month, stopping at today or the last entry after it. */
export function dailyBalances(settings: Opening, entries: readonly Entry[], owner: Owner, month: string, today: string) {
  const changes = new Map<string, bigint>()
  let balance = BigInt(owner === 'me' ? settings.myOpeningPaise : settings.brotherOpeningPaise)
  let last = today
  for (const entry of entries) {
    if (entry.owner !== owner || entry.date.slice(0, 7) > month) continue
    if (entry.date < `${month}-01`) balance += signedAmount(entry)
    else {
      changes.set(entry.date, (changes.get(entry.date) ?? 0n) + signedAmount(entry))
      if (entry.date > last) last = entry.date
    }
  }
  const days: { date: string; balance: bigint }[] = []
  const day = new Date(`${month}-01T12:00:00`)
  for (let date = localDate(day); date.startsWith(month) && date <= last; date = localDate(day)) {
    balance += changes.get(date) ?? 0n
    days.push({ date, balance })
    day.setDate(day.getDate() + 1)
  }
  return days
}

const noteKey = (note: string) => note.trim().toLowerCase()

/** Adds up entries with the same name, so each project or kind of expense is one line, largest first. */
export function totalsByNote(entries: readonly Entry[], owner: Owner, type: EntryType, month: string) {
  const groups = new Map<string, { name: string; total: bigint; entries: Entry[] }>()
  for (const entry of entries) {
    if (entry.owner !== owner || entry.type !== type || !entry.date.startsWith(month)) continue
    const key = noteKey(entry.note)
    const group = groups.get(key) ?? { name: entry.note.trim(), total: 0n, entries: [] }
    group.total += BigInt(entry.amountPaise)
    group.entries.push(entry)
    groups.set(key, group)
  }
  return [...groups.values()].sort((a, b) => (a.total === b.total ? 0 : a.total > b.total ? -1 : 1))
}

const usualNotes: Record<EntryType, string[]> = {
  in: ['Project', 'Salary', 'Advance'],
  out: ['Food', 'Travel', 'Recharge', 'Bills', 'Shopping'],
}

/** Names to offer as buttons: the ones used most recently, then common ones. */
export function suggestNotes(sortedEntries: readonly Entry[], owner: Owner, type: EntryType, limit = 6): string[] {
  const used = sortedEntries.filter((entry) => entry.owner === owner && entry.type === type && entry.note.trim())
  const names = new Map<string, string>()
  for (const name of [...used.map(({ note }) => note.trim()), ...usualNotes[type]]) {
    if (names.size === limit) break
    if (!names.has(noteKey(name))) names.set(noteKey(name), name)
  }
  return [...names.values()]
}

export function newestFirst(entries: readonly Entry[]): Entry[] {
  return [...entries].sort((first, second) =>
    second.date.localeCompare(first.date) ||
    second.createdAt.localeCompare(first.createdAt) ||
    second.id.localeCompare(first.id),
  )
}

export function entriesByMonth(sortedEntries: readonly Entry[], filter: Owner | 'all') {
  const groups = new Map<string, Entry[]>()
  for (const entry of sortedEntries) {
    if (filter !== 'all' && entry.owner !== filter) continue
    const month = entry.date.slice(0, 7)
    const group = groups.get(month) ?? []
    group.push(entry)
    groups.set(month, group)
  }
  return Array.from(groups, ([month, entries]) => ({
    month, entries, ...monthTotals(sortedEntries, filter === 'brother' ? 'brother' : 'me', month),
  }))
}
