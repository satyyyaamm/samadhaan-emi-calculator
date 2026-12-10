// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { EmiCalculator } from './EmiCalculator.tsx'

afterEach(() => {
  cleanup()
})

describe('EmiCalculator', () => {
  it('keeps loan inputs out of a surrounding form and shows a validated EMI', async () => {
    const user = userEvent.setup()
    render(
      <form>
        <EmiCalculator />
        <button type="submit">Submit host form</button>
      </form>,
    )

    const amount = screen.getByLabelText('Loan amount')
    const rate = screen.getByLabelText('Annual interest rate')
    const duration = screen.getByLabelText('Duration')

    expect(amount).toBeInstanceOf(HTMLInputElement)
    expect((amount as HTMLInputElement).form).toBeNull()
    expect((amount as HTMLInputElement).name).toBe('')

    await user.type(amount, '100000<script>')
    await user.type(rate, '10')
    await user.type(duration, '12')

    expect(amount).toHaveValue('100000')
    expect(screen.getByText('₹8,791.59')).toBeTruthy()
    expect(screen.getByText('₹5,499.08')).toBeTruthy()
    expect(screen.getByText('₹1,05,499.08')).toBeTruthy()
  })

  it('shows field errors and moves focus to the first invalid input', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.click(screen.getByRole('button', { name: 'Show EMI' }))

    expect(document.activeElement).toBe(screen.getByLabelText('Loan amount'))
    expect(screen.getByText('Enter the loan amount.')).toBeTruthy()
    expect(screen.getByText('Enter the annual interest rate.')).toBeTruthy()
    expect(screen.getByText('Enter the tenure.')).toBeTruthy()
  })

  it('explains when the duration is too long for years', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.type(screen.getByLabelText('Loan amount'), '500000')
    await user.type(screen.getByLabelText('Annual interest rate'), '8.5')
    await user.type(screen.getByLabelText('Duration'), '60')
    await user.click(screen.getByRole('radio', { name: 'Years' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a whole number of years from 1 to 30.')
    expect(screen.getByText('Not calculated yet')).toBeTruthy()
  })

  it('converts years to months and clears back to an empty estimate', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.type(screen.getByLabelText('Loan amount'), '120000')
    await user.type(screen.getByLabelText('Annual interest rate'), '0')
    await user.click(screen.getByRole('radio', { name: 'Years' }))
    await user.type(screen.getByLabelText('Duration'), '1')

    expect(screen.getByText('₹10,000.00')).toBeTruthy()
    expect(screen.getByText(/for 12 months/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.getByLabelText('Loan amount')).toHaveValue('')
    expect(screen.getByText('Not calculated yet')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByLabelText('Loan amount'))
  })
})
