const indianDigits = new Intl.NumberFormat('en-IN')

export function moneyInput(paise: number | bigint): string {
  const value = BigInt(paise)
  const absolute = value < 0n ? -value : value
  const fraction = absolute % 100n
  return `${value < 0n ? '-' : ''}${absolute / 100n}${fraction ? `.${String(fraction).padStart(2, '0')}` : ''}`
}

export function money(paise: number | bigint): string {
  const value = BigInt(paise)
  const absolute = value < 0n ? -value : value
  const [, fraction] = moneyInput(absolute).split('.')
  return `${value < 0n ? '−' : ''}₹${indianDigits.format(absolute / 100n)}${fraction ? `.${fraction}` : ''}`
}

export function isPaise(value: unknown, allowZero = false): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= (allowZero ? 0 : 1)
}

export function parseAmount(input: string, allowZero = false):
  { paise: number; error?: never } | { paise?: never; error: string } {
  const value = input.trim()
  if (!value) return { error: 'Enter an amount.' }
  if (value.startsWith('-') || value.startsWith('−')) return { error: allowZero ? 'The amount cannot be negative.' : 'Enter an amount above zero.' }

  const parts = /^(?:(\d+)|(\d{1,2}(?:,\d{2})*,\d{3})|(\d{1,3}(?:,\d{3})+))?(?:\.(\d{0,2}))?$/.exec(value)
  if (!parts || (!parts[1] && !parts[2] && !parts[3] && !parts[4])) {
    return { error: 'Enter a valid amount with up to two decimal places.' }
  }

  const rupees = (parts[1] ?? parts[2] ?? parts[3] ?? '0').replaceAll(',', '')
  const paise = Number(`${rupees}${(parts[4] ?? '').padEnd(2, '0')}`)
  if (!Number.isSafeInteger(paise)) return { error: 'This amount is too large.' }
  if (!allowZero && paise === 0) return { error: 'Enter an amount above zero.' }
  return { paise }
}
