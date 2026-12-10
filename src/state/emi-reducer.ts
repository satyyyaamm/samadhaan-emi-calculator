import { sanitizeField } from '../validation/sanitize.ts'
import { initialEmiState, type EmiAction, type EmiState } from './emi-state.ts'

export function emiReducer(state: EmiState, action: EmiAction): EmiState {
  switch (action.type) {
    case 'set':
      return { ...state, [action.field]: sanitizeField(action.field, action.value) }
    case 'touch':
      return { ...state, touched: { ...state.touched, [action.field]: true } }
    case 'touch-all':
      return { ...state, touched: { principal: true, annualRate: true, tenure: true } }
    case 'set-unit':
      return { ...state, tenureUnit: action.unit }
    case 'reset':
      return initialEmiState
    default: {
      const unknown: never = action
      throw new Error(`Unknown action: ${JSON.stringify(unknown)}`)
    }
  }
}
