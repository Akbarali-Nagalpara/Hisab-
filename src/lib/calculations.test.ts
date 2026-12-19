import { describe, expect, it } from 'vitest'
import { calculateBalances, dailyBalances, entriesByMonth, everyMonth, monthlyTrend, monthTotals, newestFirst, overspendMessages, previewBalances, suggestNotes, totalsByNote } from './calculations'
import { niceTicks, shortMoney } from './chart'
import { isLocalDate, localDate, shiftMonth } from './dates'
import type { Entry } from './model'
import { money, parseAmount } from './money'

const opening = { myOpeningPaise: 2_000_000, brotherOpeningPaise: 1_500_000 }
const today = localDate(new Date(2026, 11, 15, 0, 3))

function entry(id: string, owner: Entry['owner'], type: Entry['type'], amountPaise: number, date = today): Entry {
  return { id, owner, type, amountPaise, date, note: '', createdAt: `${date}T08:00:00.000Z`, updatedAt: `${date}T08:00:00.000Z` }
}

const entries = [
  entry('1', 'me', 'in', 1_000_000),
  entry('2', 'brother', 'in', 500_000),
  entry('3', 'me', 'out', 200_000),
]

describe('ledger calculations', () => {
  it('splits a ₹10 account holding ₹6 of my brother\'s money, then adds my project income', () => {
    const start = { myOpeningPaise: 400, brotherOpeningPaise: 600 }
    expect(calculateBalances(start, [])).toEqual({ me: 400n, brother: 600n, total: 1_000n })
    expect(calculateBalances(start, [entry('1', 'me', 'in', 500)])).toEqual({ me: 900n, brother: 600n, total: 1_500n })
  })

  it('groups a month by name and suggests names already used', () => {
    const named = [
      { ...entry('1', 'me', 'in', 100), note: 'Website' }, { ...entry('2', 'me', 'in', 300), note: ' website' },
      { ...entry('3', 'me', 'in', 900), note: 'Logo' }, { ...entry('4', 'me', 'in', 5, '2026-11-30'), note: 'Old' },
      { ...entry('5', 'brother', 'in', 7), note: 'His' }, entry('6', 'me', 'in', 1),
    ]
    expect(totalsByNote(named, 'me', 'in', '2026-12').map(({ name, total, entries }) => ({ name, total, ids: entries.map(({ id }) => id) }))).toEqual([
      { name: 'Logo', total: 900n, ids: ['3'] }, { name: 'Website', total: 400n, ids: ['1', '2'] }, { name: '', total: 1n, ids: ['6'] },
    ])
    expect(suggestNotes(named, 'me', 'in')).toEqual(['Website', 'Logo', 'Old', 'Project', 'Salary', 'Advance'])
  })

  it('adds up every month, year and everything for one person', () => {
    const all = [
      entry('1', 'me', 'out', 300, '2025-12-31'), entry('2', 'me', 'in', 1_000, '2026-01-01'),
      entry('3', 'me', 'out', 200, '2026-03-05'), entry('4', 'me', 'out', 50, '2026-03-06'),
      entry('5', 'brother', 'out', 9_999, '2026-03-06'),
    ]
    expect(everyMonth(all, 'me')).toEqual({
      total: { income: 1_000n, spent: 550n, left: 450n },
      years: [
        { year: '2026', income: 1_000n, spent: 250n, left: 750n, months: [
          { month: '2026-03', income: 0n, spent: 250n, left: -250n }, { month: '2026-01', income: 1_000n, spent: 0n, left: 1_000n },
        ] },
        { year: '2025', income: 0n, spent: 300n, left: -300n, months: [{ month: '2025-12', income: 0n, spent: 300n, left: -300n }] },
      ],
    })
    expect(everyMonth([], 'me').years).toEqual([])
  })

  it('gives the charts every month and every day, ending at the real balance', () => {
    const all = [entry('0', 'me', 'out', 500, '2026-10-31'), ...entries.map((item, index) => ({ ...item, date: `2026-12-0${index + 1}` }))]
    expect(monthlyTrend(all, 'me', '2026-12', 3).map(({ month, income, spent }) => [month, income, spent])).toEqual([
      ['2026-10', 0n, 500n], ['2026-11', 0n, 0n], ['2026-12', 1_000_000n, 200_000n],
    ])
    const days = dailyBalances(opening, all, 'me', '2026-12', today)
    expect(days).toHaveLength(15)
    expect(days[0]).toEqual({ date: '2026-12-01', balance: 2_999_500n })
    expect(days.at(-1)!.balance).toBe(calculateBalances(opening, all).me)
    expect(dailyBalances(opening, all, 'me', '2026-11', today)).toHaveLength(30)
    expect(dailyBalances(opening, all, 'me', '2027-01', today)).toEqual([])
  })

  it('labels chart axes with clean Indian amounts', () => {
    expect(niceTicks(0, 2_300_000)).toEqual([0, 1_000_000, 2_000_000, 3_000_000])
    expect(niceTicks(-40_000, 100_000)).toEqual([-50_000, 0, 50_000, 100_000])
    expect(niceTicks(0, 0)).toEqual([0, 100])
    expect([50_000, 2_000_000, 15_000_000, -2_000_000_000].map(shortMoney)).toEqual(['₹500', '₹20K', '₹1.5L', '−₹2Cr'])
  })

  it('moves between months across a year', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })

  it('reconciles the requested balances', () => {
    const balances = calculateBalances(opening, entries)
    expect(balances).toEqual({ me: 2_800_000n, brother: 2_000_000n, total: 4_800_000n })
    expect(monthTotals(entries, 'me', '2026-12')).toEqual({ income: 1_000_000n, spent: 200_000n, left: 800_000n })
  })

  it('handles negative balances and previews an edit or a change of owner', () => {
    const outgoing = entry('4', 'me', 'out', 2_800_001)
    const balances = calculateBalances(opening, [...entries, outgoing])
    expect(balances.me).toBe(-1n)
    const all = [...entries, outgoing]
    expect(previewBalances(opening, all, { ...outgoing, amountPaise: 100 }, '4').me).toBe(2_799_900n)
    expect(previewBalances(opening, all, { ...outgoing, owner: 'brother', amountPaise: 100 }, '4')).toMatchObject({ me: 2_800_000n, brother: 1_999_900n })
    expect(previewBalances(opening, entries, outgoing, 'new').me).toBe(-1n)
    expect(calculateBalances(opening, [entry('5', 'brother', 'out', 1_500_001)]).brother).toBe(-1n)
  })

  it('words overspending', () => {
    expect(overspendMessages({ me: 0n, brother: 0n })).toEqual([])
    expect(overspendMessages({ me: -50_000n, brother: 1n })).toEqual(["You have used ₹500 of your brother's money."])
    expect(overspendMessages({ me: 1n, brother: -50_050n })).toEqual(['Your brother has used ₹500.50 of your money.'])
  })

  it("shows each person's own monthly totals under their filter", () => {
    const older = entry('4', 'me', 'in', 45, '2026-11-30')
    const sorted = newestFirst([older, ...entries])
    expect(sorted.map(({ id }) => id)).toEqual(['3', '2', '1', '4'])
    expect(entriesByMonth(sorted, 'all').map(({ month, income, spent }) => [month, income, spent])).toEqual([
      ['2026-12', 1_000_000n, 200_000n], ['2026-11', 45n, 0n],
    ])
    expect(entriesByMonth(sorted, 'brother')).toEqual([
      { month: '2026-12', entries: [entries[1]], income: 500_000n, spent: 0n, left: 500_000n },
    ])
  })

  it('calculates totals exactly above the safe number range', () => {
    const largest = Number.MAX_SAFE_INTEGER
    const balances = calculateBalances({ myOpeningPaise: largest, brotherOpeningPaise: largest }, [])
    expect(balances.total).toBe(2n * BigInt(largest))
  })
})

describe('amounts and dates', () => {
  it('formats Indian rupees and preserves fractional paise exactly', () => {
    expect(money(12_500_000)).toBe('₹1,25,000')
    expect(money(-12_500_009)).toBe('−₹1,25,000.09')
    expect(parseAmount('1,25,000.09')).toEqual({ paise: 12_500_009 })
    expect(parseAmount('.1')).toEqual({ paise: 10 })
    expect(parseAmount('0', true)).toEqual({ paise: 0 })
    for (const invalid of ['', '0', '-1', '1.001', '1,2', '1e3', '90071992547409.92']) {
      expect(parseAmount(invalid).error).toBeTruthy()
    }
  })

  it('uses the local calendar and rejects impossible backup dates', () => {
    expect(today).toBe('2026-12-15')
    expect(isLocalDate('2024-02-29')).toBe(true)
    expect(isLocalDate('2026-02-29')).toBe(false)
  })
})
