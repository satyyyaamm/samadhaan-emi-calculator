import type { FieldName } from './fields.ts'

export function sanitizePrincipal(raw: string): string {
  const digits = leadingDigits(raw.replace(/[,\s₹]/g, ''))
  return digits.replace(/^0+(?=\d)/, '').slice(0, 10)
}

export function sanitizeRate(raw: string): string {
  const matched = raw.replace(/[,\s%]/g, '').match(/^\d*\.?\d*/)?.[0] ?? ''
  const dot = matched.indexOf('.')
  const wholeRaw = (dot === -1 ? matched : matched.slice(0, dot)).slice(0, 3)
  if (dot === -1) return wholeRaw
  const fraction = matched.slice(dot + 1).slice(0, 2)
  const whole = wholeRaw === '' ? '0' : wholeRaw
  return `${whole}.${fraction}`
}

export function sanitizeTenure(raw: string): string {
  return leadingDigits(raw).replace(/^0+(?=\d)/, '').slice(0, 3)
}

export function sanitizeField(field: FieldName, raw: string): string {
  switch (field) {
    case 'principal':
      return sanitizePrincipal(raw)
    case 'annualRate':
      return sanitizeRate(raw)
    case 'tenure':
      return sanitizeTenure(raw)
    default: {
      const unknown: never = field
      return unknown
    }
  }
}

function leadingDigits(value: string): string {
  return value.match(/^\d*/)?.[0] ?? ''
}
