import Decimal from 'decimal.js'

const wholeRupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export function formatInr(value: Decimal): string {
  const fixed = value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2)
  const negative = fixed.startsWith('-')
  const unsigned = negative ? fixed.slice(1) : fixed
  const [whole, frac] = unsigned.split('.')
  if (whole === undefined || frac === undefined) {
    throw new Error('Unable to format amount.')
  }
  return `${negative ? '-' : ''}₹${wholeRupees.format(BigInt(whole))}.${frac}`
}

export function formatInrWhole(amount: number): string {
  return `₹${wholeRupees.format(amount)}`
}

export function formatShare(part: Decimal, total: Decimal): string {
  if (total.lte(0)) return '0.0'
  return part.div(total).mul(100).toFixed(1)
}

export function shareWidth(part: Decimal, total: Decimal): number {
  if (total.lte(0)) return 0
  const percent = part.div(total).mul(100)
  return Decimal.max(0, Decimal.min(100, percent)).toDecimalPlaces(2).toNumber()
}
