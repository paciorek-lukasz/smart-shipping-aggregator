import { describe, expect, it } from 'vitest'
import { initialWizardState, wizardReducer, type WizardState } from './wizard'
import type { Party } from './party'

const party: Party = {
  name: 'Jan Kowalski',
  address: 'ul. Prosta 1',
  postalCode: '00-001',
  city: 'Warszawa',
  country: 'PL',
  phone: '+48123456789',
  email: 'jan@example.com',
}

function atSummary(): WizardState {
  let state = initialWizardState()
  state = wizardReducer(state, { type: 'chooseDelivery', deliveryType: 'DELIVERY_TYPE_PICKUP' })
  state = wizardReducer(state, { type: 'submitDelivery' })
  state = wizardReducer(state, { type: 'submitSender', party })
  state = wizardReducer(state, { type: 'submitRecipient', party: { ...party, name: 'Anna Nowak' } })
  return state
}

describe('wizardReducer', () => {
  it('starts on the delivery step with home delivery selected', () => {
    const state = initialWizardState()
    expect(state.step).toBe('delivery')
    expect(state.deliveryType).toBe('DELIVERY_TYPE_HOME_DELIVERY')
  })

  it('walks forward through the four steps', () => {
    let state = initialWizardState()
    state = wizardReducer(state, { type: 'submitDelivery' })
    expect(state.step).toBe('sender')
    state = wizardReducer(state, { type: 'submitSender', party })
    expect(state.step).toBe('recipient')
    expect(state.sender).toEqual(party)
    state = wizardReducer(state, { type: 'submitRecipient', party })
    expect(state.step).toBe('summary')
    expect(state.recipient).toEqual(party)
  })

  it('goes back one step at a time and keeps the entered data', () => {
    let state = wizardReducer(initialWizardState(), { type: 'submitDelivery' })
    state = wizardReducer(state, { type: 'submitSender', party })
    state = wizardReducer(state, { type: 'back' })
    expect(state.step).toBe('sender')
    expect(state.sender).toEqual(party)
    state = wizardReducer(state, { type: 'back' })
    expect(state.step).toBe('delivery')
    state = wizardReducer(state, { type: 'back' })
    expect(state.step).toBe('delivery')
  })

  it('does not allow jumping ahead of the furthest step reached', () => {
    const state = wizardReducer(initialWizardState(), { type: 'goToStep', step: 'summary' })
    expect(state.step).toBe('delivery')
  })

  it('allows jumping back to a step that was already reached', () => {
    const state = wizardReducer(atSummary(), { type: 'goToStep', step: 'sender' })
    expect(state.step).toBe('sender')
  })

  it('returns straight to the summary after editing from the summary', () => {
    let state = wizardReducer(atSummary(), { type: 'goToStep', step: 'sender' })
    state = wizardReducer(state, { type: 'submitSender', party: { ...party, name: 'Piotr Zielinski' } })
    expect(state.step).toBe('summary')
    expect(state.sender.name).toBe('Piotr Zielinski')
  })

  it('goes back to the summary, not to the previous step, when an edit is cancelled', () => {
    let state = wizardReducer(atSummary(), { type: 'goToStep', step: 'recipient' })
    state = wizardReducer(state, { type: 'back' })
    expect(state.step).toBe('summary')
  })

  it('still moves forward normally when jumping back before the summary was reached', () => {
    let state = wizardReducer(initialWizardState(), { type: 'submitDelivery' })
    state = wizardReducer(state, { type: 'submitSender', party })
    state = wizardReducer(state, { type: 'goToStep', step: 'sender' })
    state = wizardReducer(state, { type: 'submitSender', party })
    expect(state.step).toBe('recipient')
  })

  it('restarts with empty data', () => {
    const state = wizardReducer(atSummary(), { type: 'restart' })
    expect(state).toEqual(initialWizardState())
  })
})
