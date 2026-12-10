import Decimal from 'decimal.js'
import { z } from 'zod'
import type { EmiInput } from '../domain/emi.ts'
import { LIMITS, type TenureUnit } from '../domain/limits.ts'
import { formatInrWhole } from '../lib/format.ts'
import type { FieldErrors, FieldName } from './fields.ts'

const amountRange = `Enter a whole amount from ${formatInrWhole(LIMITS.principalMin)} to ${formatInrWhole(LIMITS.principalMax)}.`
const rateRange = 'Enter an annual rate from 0% to 36%, with at most 2 decimal places.'
const monthRange = 'Enter a whole number of months from 1 to 360.'
const yearRange = 'Enter a whole number of years from 1 to 30.'

const ratePattern = /^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/

export type EmiFormValues = {
  principal: string
  annualRate: string
  tenure: string
  tenureUnit: TenureUnit
}

export type ValidationResult = { ok: true; value: EmiInput } | { ok: false; errors: FieldErrors }

const emiFormSchema = z
  .object({
    principal: z.string(),
    annualRate: z.string(),
    tenure: z.string(),
    tenureUnit: z.enum(['months', 'years']),
  })
  .superRefine((value, ctx) => {
    const issue = (path: FieldName, message: string) => {
      ctx.addIssue({ code: 'custom', path: [path], message })
    }

    if (value.principal.trim() === '') {
      issue('principal', 'Enter the loan amount.')
    } else if (!/^\d+$/.test(value.principal)) {
      issue('principal', 'Use whole rupees, without commas or symbols.')
    } else if (!/^[1-9]\d*$/.test(value.principal)) {
      issue('principal', amountRange)
    } else {
      const amount = new Decimal(value.principal)
      if (amount.lt(LIMITS.principalMin) || amount.gt(LIMITS.principalMax)) {
        issue('principal', amountRange)
      }
    }

    if (value.annualRate.trim() === '') {
      issue('annualRate', 'Enter the annual interest rate.')
    } else if (!ratePattern.test(value.annualRate)) {
      issue('annualRate', rateRange)
    } else {
      const rate = new Decimal(value.annualRate)
      if (rate.lt(LIMITS.annualRateMin) || rate.gt(LIMITS.annualRateMax)) {
        issue('annualRate', rateRange)
      }
    }

    const tenureMessage = value.tenureUnit === 'years' ? yearRange : monthRange
    const tenureMax = value.tenureUnit === 'years' ? LIMITS.tenureYearsMax : LIMITS.tenureMonthsMax
    if (value.tenure.trim() === '') {
      issue('tenure', 'Enter the tenure.')
    } else if (!/^[1-9]\d*$/.test(value.tenure)) {
      issue('tenure', tenureMessage)
    } else {
      const tenure = Number(value.tenure)
      if (!Number.isSafeInteger(tenure) || tenure < 1 || tenure > tenureMax) {
        issue('tenure', tenureMessage)
      }
    }
  })

export function validateEmiForm(values: EmiFormValues): ValidationResult {
  const parsed = emiFormSchema.safeParse(values)
  if (!parsed.success) {
    const errors: FieldErrors = {}
    for (const item of parsed.error.issues) {
      const field = item.path[0]
      if (isFieldName(field) && errors[field] === undefined) {
        errors[field] = item.message
      }
    }
    return { ok: false, errors }
  }

  const tenure = Number(parsed.data.tenure)
  return {
    ok: true,
    value: {
      principal: new Decimal(parsed.data.principal),
      annualRatePercent: new Decimal(parsed.data.annualRate),
      tenureMonths: parsed.data.tenureUnit === 'years' ? tenure * 12 : tenure,
    },
  }
}

function isFieldName(value: unknown): value is FieldName {
  return value === 'principal' || value === 'annualRate' || value === 'tenure'
}
