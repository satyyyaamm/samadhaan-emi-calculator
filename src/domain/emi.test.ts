import Decimal from 'decimal.js'
import { describe, expect, it } from 'vitest'
import { calculateEmi, type EmiInput } from './emi.ts'

function input(principal: string, annualRatePercent: string, tenureMonths: number): EmiInput {
  return {
    principal: new Decimal(principal),
    annualRatePercent: new Decimal(annualRatePercent),
    tenureMonths,
  }
}

describe('calculateEmi', () => {
  it('matches the reducing-balance formula for a one-year loan', () => {
    const schedule = calculateEmi(input('100000', '10', 12))

    expect(schedule.monthlyEmi.toFixed(2)).toBe('8791.59')
    expect(schedule.finalInstalment.toFixed(2)).toBe('8791.59')
    expect(schedule.totalPayable.toFixed(2)).toBe('105499.08')
    expect(schedule.totalInterest.toFixed(2)).toBe('5499.08')
    expect(schedule.adjustedFinalInstalment).toBe(false)
  })

  it('rounds a five-year loan half-up to the paise', () => {
    const schedule = calculateEmi(input('500000', '8.5', 60))

    expect(schedule.monthlyEmi.toFixed(2)).toBe('10258.27')
    expect(schedule.totalInterest.toFixed(2)).toBe('115496.20')
    expect(schedule.totalPayable.toFixed(2)).toBe('615496.20')
  })

  it('keeps a zero-interest loan equal to principal by adjusting the final instalment', () => {
    const schedule = calculateEmi(input('1000000', '0', 12))

    expect(schedule.monthlyEmi.toFixed(2)).toBe('83333.33')
    expect(schedule.finalInstalment.toFixed(2)).toBe('83333.37')
    expect(schedule.totalPayable.toFixed(2)).toBe('1000000.00')
    expect(schedule.totalInterest.toFixed(2)).toBe('0.00')
    expect(schedule.adjustedFinalInstalment).toBe(true)
  })

  it('divides an exact zero-interest loan with no remainder', () => {
    const schedule = calculateEmi(input('120000', '0', 12))

    expect(schedule.monthlyEmi.toFixed(2)).toBe('10000.00')
    expect(schedule.finalInstalment.toFixed(2)).toBe('10000.00')
    expect(schedule.totalInterest.toFixed(2)).toBe('0.00')
    expect(schedule.adjustedFinalInstalment).toBe(false)
  })

  it('keeps total interest equal to total payable minus principal', () => {
    const cases: Array<[string, string, number]> = [
      ['100000', '10', 12],
      ['500000', '8.5', 60],
      ['10000000', '36', 360],
      ['1000', '0.01', 1],
      ['1000', '0', 3],
    ]

    for (const [principal, rate, months] of cases) {
      const schedule = calculateEmi(input(principal, rate, months))
      expect(schedule.totalPayable.minus(schedule.principal).eq(schedule.totalInterest)).toBe(true)
      expect(schedule.totalInterest.gte(0)).toBe(true)
      expect(schedule.totalPayable.gte(schedule.principal)).toBe(true)
    }
  })

  it('rejects values outside the calculator bounds', () => {
    expect(() => calculateEmi(input('100.5', '10', 12))).toThrow(RangeError)
    expect(() => calculateEmi(input('100000', '-1', 12))).toThrow(RangeError)
    expect(() => calculateEmi(input('100000', '36.01', 12))).toThrow(RangeError)
    expect(() => calculateEmi(input('100000', '10', 0))).toThrow(RangeError)
    expect(() => calculateEmi(input('100000', '10', 361))).toThrow(RangeError)
  })
})
