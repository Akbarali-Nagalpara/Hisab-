export type Owner = 'me' | 'brother'
export type EntryType = 'in' | 'out'

export interface Entry {
  id: string
  owner: Owner
  type: EntryType
  amountPaise: number
  date: string
  note: string
  createdAt: string
  updatedAt: string
}

export interface Settings {
  myOpeningPaise: number
  brotherOpeningPaise: number
  lastMatchedAt: string | null
}

export interface Ledger {
  settings: Settings | undefined
  entries: Entry[]
}

export interface Backup {
  app: 'IncomeTracker'
  version: 1
  exportedAt: string
  settings: Settings
  entries: Entry[]
}
