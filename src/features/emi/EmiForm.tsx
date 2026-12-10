import { RotateCcw } from 'lucide-react'
import type { Ref } from 'react'
import { Button } from '../../components/ui/button.tsx'
import { TextField } from '../../components/ui/text-field.tsx'
import { LIMITS, type TenureUnit } from '../../domain/limits.ts'
import { cn } from '../../lib/cn.ts'
import { formatInrWhole } from '../../lib/format.ts'
import { isolatedFormId } from '../../security/form.ts'
import { useEmiCalculator } from '../../state/emi-context.ts'
import type { FieldName } from '../../validation/fields.ts'

const amountRange = `Whole rupees from ${formatInrWhole(LIMITS.principalMin)} to ${formatInrWhole(LIMITS.principalMax)}.`

function principalHint(value: string): string {
  if (!/^\d+$/.test(value)) return amountRange
  const amount = Number(value)
  if (!Number.isSafeInteger(amount)) return amountRange
  return `${formatInrWhole(amount)}. ${amountRange}`
}

type FieldRefs = Record<FieldName, Ref<HTMLInputElement>>

type EmiFormProps = {
  instanceId: string
  fieldRefs: FieldRefs
  onShow: () => void
  onClear: () => void
}

export function EmiForm({ instanceId, fieldRefs, onShow, onClear }: EmiFormProps) {
  const calculator = useEmiCalculator()
  const form = isolatedFormId(instanceId)
  const { state, validation } = calculator

  function errorFor(field: FieldName): string | undefined {
    if (!state.touched[field] || validation.ok) return undefined
    return validation.errors[field]
  }

  const tenureHint =
    state.tenureUnit === 'years'
      ? 'From 1 to 30 years. Years are converted to months before the EMI is calculated.'
      : 'From 1 to 360 months.'

  function selectUnit(unit: TenureUnit) {
    calculator.setTenureUnit(unit)
    if (state.tenure !== '') calculator.touch('tenure')
  }

  return (
    <div
      className="rounded-xl border border-border bg-card p-6 sm:p-8"
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target instanceof HTMLInputElement && event.target.type !== 'radio') {
          event.preventDefault()
          onShow()
        }
      }}
    >
      <h2 className="text-lg font-semibold tracking-tight">Loan details</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Use the figure you expect to borrow, the annual interest rate, and how long you will repay it.
      </p>

      <div className="mt-8 space-y-6">
        <TextField
          id={`${instanceId}-principal`}
          label="Loan amount"
          value={state.principal}
          hint={principalHint(state.principal)}
          error={errorFor('principal')}
          prefix="₹"
          form={form}
          inputRef={fieldRefs.principal}
          inputMode="numeric"
          maxLength={10}
          onValueChange={calculator.setPrincipal}
          onFieldBlur={() => calculator.touch('principal')}
        />
        <TextField
          id={`${instanceId}-annualRate`}
          label="Annual interest rate"
          value={state.annualRate}
          hint="Annual reducing-balance rate from 0% to 36%, with at most 2 decimal places."
          error={errorFor('annualRate')}
          suffix="%"
          form={form}
          inputRef={fieldRefs.annualRate}
          inputMode="decimal"
          maxLength={6}
          onValueChange={calculator.setAnnualRate}
          onFieldBlur={() => calculator.touch('annualRate')}
        />

        <fieldset>
          <legend className="text-sm font-medium">Tenure unit</legend>
          <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-track p-1">
            <UnitOption
              instanceId={instanceId}
              form={form}
              unit="months"
              label="Months"
              checked={state.tenureUnit === 'months'}
              onSelect={selectUnit}
            />
            <UnitOption
              instanceId={instanceId}
              form={form}
              unit="years"
              label="Years"
              checked={state.tenureUnit === 'years'}
              onSelect={selectUnit}
            />
          </div>
        </fieldset>

        <TextField
          id={`${instanceId}-tenure`}
          label="Duration"
          value={state.tenure}
          hint={tenureHint}
          error={errorFor('tenure')}
          form={form}
          inputRef={fieldRefs.tenure}
          inputMode="numeric"
          maxLength={3}
          onValueChange={calculator.setTenure}
          onFieldBlur={() => calculator.touch('tenure')}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button form={form} className="sm:flex-1" onClick={onShow}>
            Show EMI
          </Button>
          <Button form={form} variant="secondary" onClick={onClear}>
            <RotateCcw aria-hidden="true" size={18} strokeWidth={1.75} />
            Clear
          </Button>
        </div>
      </div>
    </div>
  )
}

function UnitOption({
  instanceId,
  form,
  unit,
  label,
  checked,
  onSelect,
}: {
  instanceId: string
  form: string
  unit: TenureUnit
  label: string
  checked: boolean
  onSelect: (unit: TenureUnit) => void
}) {
  return (
    <label
      className={cn(
        'flex h-11 cursor-pointer items-center justify-center rounded-md text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
        checked ? 'bg-primary text-on-primary' : 'text-foreground',
      )}
    >
      <input
        type="radio"
        name={`${instanceId}-tenure-unit`}
        value={unit}
        form={form}
        checked={checked}
        onChange={() => onSelect(unit)}
        className="sr-only"
      />
      {label}
    </label>
  )
}
