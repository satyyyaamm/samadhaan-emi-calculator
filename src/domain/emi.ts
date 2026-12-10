import Decimal from 'decimal.js'
import { LIMITS } from './limits.ts'

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP })

export type EmiInput = {
  principal: Decimal
  annualRatePercent: Decimal
  tenureMonths: number
}

export type EmiSchedule = {
  principal: Decimal
  annualRatePercent: Decimal
  tenureMonths: number
  monthlyEmi: Decimal
  finalInstalment: Decimal
  totalPayable: Decimal
  totalInterest: Decimal
  adjustedFinalInstalment: boolean
}

/**
 * Reducing-balance EMI.
 * r = annual rate / 12 / 100
 * EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 * A zero rate is P / n.
 * The monthly figure is rounded half-up to the paise. If equal instalments
 * would repay less than the principal, the final instalment takes the shortfall.
 */
export function calculateEmi(input: EmiInput): EmiSchedule {
  assertInput(input)

  const raw = input.annualRatePercent.isZero()
    ? input.principal.div(input.tenureMonths)
    : reducingBalanceEmi(input.principal, input.annualRatePercent, input.tenureMonths)

  const monthlyEmi = raw.toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
  if (monthlyEmi.isZero()) {
    throw new RangeError('The instalment rounds to zero at paise precision.')
  }

  const uniformTotal = monthlyEmi.mul(input.tenureMonths)
  const shortfall = input.principal.minus(uniformTotal)
  const adjustedFinalInstalment = shortfall.gt(0)
  const finalInstalment = adjustedFinalInstalment ? monthlyEmi.plus(shortfall) : monthlyEmi
  const totalPayable = adjustedFinalInstalment ? input.principal : uniformTotal
  const totalInterest = totalPayable.minus(input.principal)

  return {
    principal: input.principal,
    annualRatePercent: input.annualRatePercent,
    tenureMonths: input.tenureMonths,
    monthlyEmi,
    finalInstalment,
    totalPayable,
    totalInterest,
    adjustedFinalInstalment,
  }
}

function reducingBalanceEmi(principal: Decimal, annualRatePercent: Decimal, tenureMonths: number): Decimal {
  const monthlyRate = annualRatePercent.div(12).div(100)
  const factor = monthlyRate.plus(1).pow(tenureMonths)
  return principal.mul(monthlyRate).mul(factor).div(factor.minus(1))
}

function assertInput(input: EmiInput): void {
  if (!input.principal.isFinite() || !input.principal.isInteger() || input.principal.lte(0)) {
    throw new RangeError('Principal must be a positive whole number of rupees.')
  }
  if (
    !Number.isInteger(input.tenureMonths) ||
    input.tenureMonths < LIMITS.tenureMonthsMin ||
    input.tenureMonths > LIMITS.tenureMonthsMax
  ) {
    throw new RangeError('Tenure must be between 1 and 360 months.')
  }
  if (
    !input.annualRatePercent.isFinite() ||
    input.annualRatePercent.lt(LIMITS.annualRateMin) ||
    input.annualRatePercent.gt(LIMITS.annualRateMax)
  ) {
    throw new RangeError('Annual interest rate must be between 0 and 36.')
  }
}
