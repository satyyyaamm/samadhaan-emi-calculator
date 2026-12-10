import { describe, expect, it } from 'vitest'
import { validateEmiForm } from './emi-form.ts'
import { sanitizeField, sanitizePrincipal, sanitizeRate, sanitizeTenure } from './sanitize.ts'

describe('sanitize', () => {
  it('strips symbols, markup, and extra precision before state is updated', () => {
    expect(sanitizePrincipal('₹1,00,000<script>')).toBe('100000')
    expect(sanitizePrincipal('0005000')).toBe('5000')
    expect(sanitizePrincipal('1234567890123')).toBe('1234567890')
    expect(sanitizeRate('10.259abc')).toBe('10.25')
    expect(sanitizeRate('.5')).toBe('0.5')
    expect(sanitizeRate('10.2.9')).toBe('10.2')
    expect(sanitizeTenure('018 months')).toBe('18')
    expect(sanitizeField('annualRate', '1e3')).toBe('1')
  })
})

describe('validateEmiForm', () => {
  it('accepts a loan and converts years to months', () => {
    const result = validateEmiForm({
      principal: '120000',
      annualRate: '0',
      tenure: '1',
      tenureUnit: 'years',
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.tenureMonths).toBe(12)
    expect(result.value.principal.toFixed(0)).toBe('120000')
    expect(result.value.annualRatePercent.toFixed(2)).toBe('0.00')
  })

  it('reports an error beside each invalid field', () => {
    const result = validateEmiForm({
      principal: '',
      annualRate: '40',
      tenure: '0',
      tenureUnit: 'months',
    })

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.principal).toBe('Enter the loan amount.')
    expect(result.errors.annualRate).toMatch(/0% to 36%/)
    expect(result.errors.tenure).toMatch(/1 to 360/)
  })

  it('rejects commas, exponents, and amounts outside the range', () => {
    const commas = validateEmiForm({
      principal: '100,000',
      annualRate: '10',
      tenure: '12',
      tenureUnit: 'months',
    })
    const tiny = validateEmiForm({
      principal: '999',
      annualRate: '10.555',
      tenure: '31',
      tenureUnit: 'years',
    })

    expect(commas.ok).toBe(false)
    expect(tiny.ok).toBe(false)
    if (commas.ok || tiny.ok) return
    expect(commas.errors.principal).toMatch(/without commas/)
    expect(tiny.errors.principal).toMatch(/₹1,000/)
    expect(tiny.errors.annualRate).toMatch(/2 decimal places/)
    expect(tiny.errors.tenure).toMatch(/1 to 30/)
  })
})
