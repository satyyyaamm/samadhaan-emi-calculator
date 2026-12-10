import { ShieldCheck } from 'lucide-react'
import { useId, useRef } from 'react'
import { EmiForm } from './EmiForm.tsx'
import { EmiResult } from './EmiResult.tsx'
import { useEmiCalculator } from '../../state/emi-context.ts'
import { EmiProvider } from '../../state/EmiProvider.tsx'
import { FIELD_NAMES, type FieldName } from '../../validation/fields.ts'

export function EmiCalculator() {
  return (
    <EmiProvider>
      <CalculatorFrame />
    </EmiProvider>
  )
}

function CalculatorFrame() {
  const instanceId = useId()
  const calculator = useEmiCalculator()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const principalRef = useRef<HTMLInputElement>(null)
  const rateRef = useRef<HTMLInputElement>(null)
  const tenureRef = useRef<HTMLInputElement>(null)

  const fieldRefs = {
    principal: principalRef,
    annualRate: rateRef,
    tenure: tenureRef,
  }

  function focusField(field: FieldName) {
    fieldRefs[field].current?.focus()
  }

  function showResult() {
    calculator.touchAll()
    const validation = calculator.validation
    if (!validation.ok) {
      const firstInvalid = FIELD_NAMES.find((field) => validation.errors[field])
      if (firstInvalid) focusField(firstInvalid)
      return
    }
    const heading = headingRef.current
    if (!heading) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    heading.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' })
    heading.focus()
  }

  function clear() {
    calculator.reset()
    principalRef.current?.focus()
  }

  return (
    <div className="min-h-full bg-background text-foreground">
      <header className="bg-primary text-on-primary">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-on-primary">
              <span className="block text-sm font-semibold tracking-[0.14em] text-accent">TASK</span>
              <span className="mt-2 block text-4xl font-semibold tracking-tight sm:text-5xl">SAMADHAAN TASK</span>
            </h1>
            <p className="mt-3 text-base text-on-primary/80">Loan EMI calculator</p>
          </div>
          <p className="flex max-w-sm items-start gap-2 text-sm leading-6 text-on-primary/80">
            <ShieldCheck aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" />
            <span>Calculated in this browser. Loan figures are not stored or sent to a server.</span>
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        <EmiForm instanceId={instanceId} fieldRefs={fieldRefs} onShow={showResult} onClear={clear} />
        <div className="lg:sticky lg:top-6">
          <EmiResult headingRef={headingRef} />
        </div>
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
        <p className="max-w-3xl text-sm leading-6 text-muted">
          This is an illustrative reducing-balance estimate. It is not a loan offer, sanction, or financial advice. Lenders
          may apply different rounding, fees, GST, insurance, or repayment dates, and those change the instalment.
        </p>
      </footer>
    </div>
  )
}
