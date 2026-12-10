/** Product bounds for an unsecured-to-mortgage style illustration. Not a lender policy. */
export const LIMITS = {
  principalMin: 1_000,
  principalMax: 100_000_000,
  annualRateMin: 0,
  annualRateMax: 36,
  tenureMonthsMin: 1,
  tenureMonthsMax: 360,
  tenureYearsMin: 1,
  tenureYearsMax: 30,
} as const

export type TenureUnit = 'months' | 'years'
