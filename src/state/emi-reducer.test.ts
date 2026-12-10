import { describe, expect, it } from 'vitest'
import { emiReducer } from './emi-reducer.ts'
import { initialEmiState } from './emi-state.ts'

describe('emiReducer', () => {
  it('stores only the sanitized field value', () => {
    const next = emiReducer(initialEmiState, {
      type: 'set',
      field: 'principal',
      value: '₹5,00,000',
    })

    expect(next.principal).toBe('500000')
    expect(next.touched.principal).toBe(false)
  })

  it('resets every field, including values that were touched', () => {
    const touched = emiReducer(
      { ...initialEmiState, principal: '1000', tenureUnit: 'years' },
      { type: 'touch-all' },
    )
    expect(emiReducer(touched, { type: 'reset' })).toEqual(initialEmiState)
  })
})
