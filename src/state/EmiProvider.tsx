import { useMemo, useReducer, type ReactNode } from 'react'
import { calculateEmi } from '../domain/emi.ts'
import { validateEmiForm } from '../validation/emi-form.ts'
import { EmiContext, type EmiContextValue } from './emi-context.ts'
import { emiReducer } from './emi-reducer.ts'
import { initialEmiState } from './emi-state.ts'

export function EmiProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(emiReducer, initialEmiState)
  const validation = useMemo(
    () =>
      validateEmiForm({
        principal: state.principal,
        annualRate: state.annualRate,
        tenure: state.tenure,
        tenureUnit: state.tenureUnit,
      }),
    [state.principal, state.annualRate, state.tenure, state.tenureUnit],
  )
  const result = useMemo(() => (validation.ok ? calculateEmi(validation.value) : null), [validation])

  const value = useMemo<EmiContextValue>(
    () => ({
      state,
      validation,
      result,
      setPrincipal: (next) => dispatch({ type: 'set', field: 'principal', value: next }),
      setAnnualRate: (next) => dispatch({ type: 'set', field: 'annualRate', value: next }),
      setTenure: (next) => dispatch({ type: 'set', field: 'tenure', value: next }),
      touch: (field) => dispatch({ type: 'touch', field }),
      touchAll: () => dispatch({ type: 'touch-all' }),
      setTenureUnit: (unit) => dispatch({ type: 'set-unit', unit }),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [state, validation, result],
  )

  return <EmiContext.Provider value={value}>{children}</EmiContext.Provider>
}
