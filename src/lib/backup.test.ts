import { describe, expect, it } from 'vitest'
import { createBackup, createCsv, parseBackup } from './backup'
import type { Entry } from './model'

const settings = { myOpeningPaise: 2_000_000, brotherOpeningPaise: 0, lastMatchedAt: '2026-12-15' }
const entry: Entry = {
  id: 'a', owner: 'me', type: 'in', amountPaise: 1_050, date: '2026-12-15', note: 'Salary',
  createdAt: '2026-12-15T08:00:00.000Z', updatedAt: '2026-12-15T08:00:00.000Z',
}

describe('backup', () => {
  it('survives an export and import unchanged', () => {
    const backup = createBackup(settings, [entry])
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup)
  })

  it('rejects files that are not complete, valid backups', () => {
    const backup = createBackup(settings, [entry])
    const damaged: unknown[] = [
      null, [], {}, { ...backup, app: 'Other' }, { ...backup, version: 2 }, { ...backup, entries: {} },
      { ...backup, settings: { ...settings, myOpeningPaise: -1 } },
      { ...backup, settings: { ...settings, lastMatchedAt: 'yesterday' } },
      { ...backup, entries: [entry, entry] },
      ...[{ amountPaise: 0 }, { amountPaise: 1.5 }, { amountPaise: '100' }, { owner: 'sister' }, { type: 'gift' },
        { date: '2026-02-30' }, { note: 5 }, { id: '' }, { createdAt: 'x' }]
        .map((change) => ({ ...backup, entries: [{ ...entry, ...change }] })),
    ]
    expect(() => parseBackup('{oops')).toThrow('Nothing was changed')
    for (const file of damaged) expect(() => parseBackup(JSON.stringify(file))).toThrow('Nothing was changed')
  })

  it('writes CSV with safe, quoted notes', () => {
    const csv = createCsv([entry, { ...entry, owner: 'brother', type: 'out', note: '=1+1, "x"' }])
    expect(csv).toBe('\uFEFFDate,Owner,Type,Amount (INR),Note\r\n2026-12-15,Me,Money in,10.50,Salary\r\n2026-12-15,Brother,Money out,10.50,"\'=1+1, ""x"""\r\n')
  })
})
