import type { TenureUnit } from '../domain/limits.ts'
import type { FieldName } from '../validation/fields.ts'

export type EmiState = {
  principal: string
  annualRate: string
  tenure: string
  tenureUnit: TenureUnit
  touched: Record<FieldName, boolean>
}

export type EmiAction =
  | { type: 'set'; field: FieldName; value: string }
  | { type: 'touch'; field: FieldName }
  | { type: 'touch-all' }
  | { type: 'set-unit'; unit: TenureUnit }
  | { type: 'reset' }

export const initialEmiState: EmiState = {
  principal: '',
  annualRate: '',
  tenure: '',
  tenureUnit: 'months',
  touched: { principal: false, annualRate: false, tenure: false },
}
