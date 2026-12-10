import type { Ref } from 'react'
import { formatInr, formatShare, shareWidth } from '../../lib/format.ts'
import { useEmiCalculator } from '../../state/emi-context.ts'

type EmiResultProps = {
  headingRef: Ref<HTMLHeadingElement>
}

export function EmiResult({ headingRef }: EmiResultProps) {
  const { result } = useEmiCalculator()
  const principalShare = result ? shareWidth(result.principal, result.totalPayable) : 0
  const interestShare = result ? shareWidth(result.totalInterest, result.totalPayable) : 0

  return (
    <section aria-label="EMI result" className="rounded-xl border border-border bg-card p-6 sm:p-8">
      <h2 ref={headingRef} tabIndex={-1} data-result className="scroll-mt-6 text-foreground outline-none">
        <span className="block text-sm font-medium text-muted">Monthly EMI</span>
        <span className="mt-2 block text-4xl font-semibold tracking-tight tabular-nums">
          {result ? formatInr(result.monthlyEmi) : 'Not calculated yet'}
        </span>
        <span className="sr-only">
          {result
            ? ` Total interest ${formatInr(result.totalInterest)}. Total payable ${formatInr(result.totalPayable)}.`
            : ' Enter a valid amount, interest rate, and tenure.'}
        </span>
      </h2>
      <p className="mt-3 text-sm leading-5 text-muted">Indicative estimate, rounded to the paise. A lender may round differently.</p>

      {result ? (
        <>
          <p className="mt-3 text-sm leading-6 text-muted">
            {formatInr(result.principal)} at {result.annualRatePercent.toFixed(2)}% p.a. for {result.tenureMonths}{' '}
            {result.tenureMonths === 1 ? 'month' : 'months'}.
          </p>
          {result.adjustedFinalInstalment ? (
            <p className="mt-3 text-sm leading-6 text-muted">
              The final instalment is {formatInr(result.finalInstalment)} so the amount repaid matches the principal to
              the paise.
            </p>
          ) : null}

          <dl className="mt-8 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-muted">Total interest</dt>
              <dd className="text-base font-medium tabular-nums">{formatInr(result.totalInterest)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
              <dt className="text-sm text-muted">Total payable</dt>
              <dd className="text-base font-medium tabular-nums">{formatInr(result.totalPayable)}</dd>
            </div>
          </dl>

          <div className="mt-8">
            <div className="flex h-3 overflow-hidden rounded-full bg-track" aria-hidden="true">
              <div className="h-full bg-primary" style={{ width: `${principalShare}%` }} />
              <div className="h-full bg-interest" style={{ width: `${interestShare}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <p>
                <span className="mr-2 inline-block size-2 rounded-full bg-primary" aria-hidden="true" />
                Principal {formatShare(result.principal, result.totalPayable)}%
              </p>
              <p>
                <span className="mr-2 inline-block size-2 rounded-full bg-interest" aria-hidden="true" />
                Interest {formatShare(result.totalInterest, result.totalPayable)}%
              </p>
            </div>
          </div>
        </>
      ) : (
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
          Enter a valid amount, interest rate, and tenure. The estimate updates on this device as you type.
        </p>
      )}
    </section>
  )
}
