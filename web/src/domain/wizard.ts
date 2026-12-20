import { emptyParty, type Party } from './party'
import type { DeliveryType } from '../api/quotes'

export const STEPS = ['delivery', 'sender', 'recipient', 'summary'] as const
export type Step = (typeof STEPS)[number]

export interface WizardState {
  step: Step
  deliveryType: DeliveryType
  sender: Party
  recipient: Party
  // Index in STEPS of the furthest step the user has reached. Steps beyond it stay locked.
  furthest: number
  // True while a finished step is being edited from the summary: submitting goes straight back.
  returnToSummary: boolean
}

export type WizardAction =
  | { type: 'chooseDelivery'; deliveryType: DeliveryType }
  | { type: 'submitDelivery' }
  | { type: 'submitSender'; party: Party }
  | { type: 'submitRecipient'; party: Party }
  | { type: 'goToStep'; step: Step }
  | { type: 'back' }
  | { type: 'restart' }

export function initialWizardState(): WizardState {
  return {
    step: 'delivery',
    deliveryType: 'DELIVERY_TYPE_HOME_DELIVERY',
    sender: emptyParty(),
    recipient: emptyParty(),
    furthest: 0,
    returnToSummary: false,
  }
}

const SUMMARY_INDEX = STEPS.indexOf('summary')

function indexOfStep(step: Step): number {
  return STEPS.indexOf(step)
}

// Moves on after a step was submitted: back to the summary when editing from there,
// otherwise to the next step, extending how far the user has got.
function advance(state: WizardState, next: Step): WizardState {
  if (state.returnToSummary) {
    return { ...state, step: 'summary', returnToSummary: false }
  }
  return {
    ...state,
    step: next,
    furthest: Math.max(state.furthest, indexOfStep(next)),
  }
}

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'chooseDelivery':
      return { ...state, deliveryType: action.deliveryType }
    case 'submitDelivery':
      return advance(state, 'sender')
    case 'submitSender':
      return advance({ ...state, sender: action.party }, 'recipient')
    case 'submitRecipient':
      return advance({ ...state, recipient: action.party }, 'summary')
    case 'goToStep': {
      const target = indexOfStep(action.step)
      if (target > state.furthest) {
        return state
      }
      return {
        ...state,
        step: action.step,
        returnToSummary: state.furthest === SUMMARY_INDEX && action.step !== 'summary',
      }
    }
    case 'back': {
      if (state.returnToSummary) {
        return { ...state, step: 'summary', returnToSummary: false }
      }
      const previous = STEPS[Math.max(0, indexOfStep(state.step) - 1)]
      return { ...state, step: previous ?? 'delivery' }
    }
    case 'restart':
      return initialWizardState()
  }
}
