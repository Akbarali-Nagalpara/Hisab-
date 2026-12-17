import { money } from './money'

/** Clean rupee steps from at or below `low` to at or above `high` (paise), always including zero. */
export function niceTicks(low: number, high: number, count = 3): number[] {
  const bottom = Math.min(0, low)
  const top = Math.max(0, high, bottom + 100)
  const rough = (top - bottom) / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(100, power * ([1, 2, 2.5, 5, 10].find((size) => size * power >= rough * 0.999) ?? 10))
  const ticks: number[] = []
  for (let index = Math.floor(bottom / step); ; index += 1) {
    ticks.push(Math.round(index * step))
    if (index * step >= top) return ticks
  }
}

/** Short money for a chart axis, in Indian units: ₹500, ₹20K, ₹1.5L, ₹2Cr. */
export function shortMoney(paise: number): string {
  const rupees = Math.abs(paise) / 100
  const [size, unit] = rupees >= 1e7 ? [1e7, 'Cr'] : rupees >= 1e5 ? [1e5, 'L'] : rupees >= 1e4 ? [1e3, 'K'] : [1, '']
  if (!unit) return money(Math.round(paise))
  return `${paise < 0 ? '−' : ''}₹${Number((rupees / size).toFixed(2))}${unit}`
}
