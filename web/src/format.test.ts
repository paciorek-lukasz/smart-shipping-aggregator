import { describe, expect, it } from 'vitest'
import { capitalise, formatDeliveryWindow, formatPrice } from './format'

describe('format helpers', () => {
  it('capitalises the first letter only', () => {
    expect(capitalise('dpd classic')).toBe('Dpd classic')
    expect(capitalise('')).toBe('')
  })

  it('formats minor units with two decimals and the currency', () => {
    expect(formatPrice(1299, 'PLN')).toBe('12.99 PLN')
    expect(formatPrice(5, 'EUR')).toBe('0.05 EUR')
  })

  it('formats a delivery window as two dates', () => {
    expect(
      formatDeliveryWindow({ start: '2026-01-05T08:00:00Z', end: '2026-01-07T18:00:00Z' }),
    ).toBe('2026-01-05 – 2026-01-07')
  })

  it('returns nothing when there is no delivery window', () => {
    expect(formatDeliveryWindow(undefined)).toBeUndefined()
  })
})
