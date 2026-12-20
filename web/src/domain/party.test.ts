import { describe, expect, it } from 'vitest'
import { emptyParty, validateParty } from './party'

const validParty = {
  name: 'Jan Kowalski',
  address: 'ul. Prosta 1',
  postalCode: '00-001',
  city: 'Warszawa',
  country: 'PL',
  phone: '+48123456789',
  email: 'jan@example.com',
} as const

describe('validateParty', () => {
  it('accepts a complete party', () => {
    expect(validateParty({ ...validParty })).toEqual({})
  })

  it('requires every field on an empty party', () => {
    const errors = validateParty(emptyParty())
    expect(Object.keys(errors).sort()).toEqual(
      ['address', 'city', 'email', 'name', 'phone', 'postalCode'].sort(),
    )
  })

  it('rejects names shorter than 3 or longer than 100 characters', () => {
    expect(validateParty({ ...validParty, name: 'Jo' }).name).toBeDefined()
    expect(validateParty({ ...validParty, name: 'x'.repeat(101) }).name).toBeDefined()
    expect(validateParty({ ...validParty, name: 'x'.repeat(100) }).name).toBeUndefined()
  })

  it('treats whitespace-only values as missing', () => {
    const errors = validateParty({ ...validParty, address: '   ', city: '\t' })
    expect(errors.address).toBeDefined()
    expect(errors.city).toBeDefined()
  })

  it('requires an international phone number (E.164)', () => {
    expect(validateParty({ ...validParty, phone: '123456789' }).phone).toBeDefined()
    expect(validateParty({ ...validParty, phone: '+48 123 456 789' }).phone).toBeDefined()
    expect(validateParty({ ...validParty, phone: '+4812' }).phone).toBeDefined()
    expect(validateParty({ ...validParty, phone: '+441234567890' }).phone).toBeUndefined()
  })

  it('requires a plausible email address', () => {
    expect(validateParty({ ...validParty, email: 'jan' }).email).toBeDefined()
    expect(validateParty({ ...validParty, email: 'jan@host' }).email).toBeDefined()
    expect(validateParty({ ...validParty, email: 'jan@host.pl' }).email).toBeUndefined()
  })

  it('rejects a country outside the supported list', () => {
    expect(validateParty({ ...validParty, country: 'US' }).country).toBeDefined()
  })
})
