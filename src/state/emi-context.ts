import { createContext, useContext } from 'react'
import type { EmiSchedule } from '../domain/emi.ts'
import type { TenureUnit } from '../domain/limits.ts'
import type { ValidationResult } from '../validation/emi-form.ts'
import type { FieldName } from '../validation/fields.ts'
import type { EmiState } from './emi-state.ts'

export type EmiContextValue = {
  state: EmiState
  validation: ValidationResult
  result: EmiSchedule | null
  setPrincipal: (value: string) => void
  setAnnualRate: (value: string) => void
  setTenure: (value: string) => void
  touch: (field: FieldName) => void
  touchAll: () => void
  setTenureUnit: (unit: TenureUnit) => void
  reset: () => void
}

export const EmiContext = createContext<EmiContextValue | null>(null)

export function useEmiCalculator(): EmiContextValue {
  const value = useContext(EmiContext)
  if (!value) {
    throw new Error('useEmiCalculator must be used inside EmiProvider.')
  }
  return value
}
