export const COUNTRIES = [
  { code: 'PL', name: 'Poland' },
  { code: 'DE', name: 'Germany' },
  { code: 'CZ', name: 'Czech Republic' },
  { code: 'UK', name: 'United Kingdom' },
  { code: 'FR', name: 'France' },
] as const

export type CountryCode = (typeof COUNTRIES)[number]['code']

export function countryName(code: string): string | undefined {
  return COUNTRIES.find((country) => country.code === code)?.name
}

export interface Party {
  name: string
  address: string
  postalCode: string
  city: string
  country: CountryCode | string
  phone: string
  email: string
}

export type PartyField = keyof Party
export type PartyErrors = Partial<Record<PartyField, string>>

export function emptyParty(): Party {
  return {
    name: '',
    address: '',
    postalCode: '',
    city: '',
    country: 'PL',
    phone: '',
    email: '',
  }
}

// These rules mirror the validation tags of the Go API (internal/domain/models.go),
// so a form that passes here is not rejected by the server for the same reasons.
const E164_PHONE = /^\+[1-9]?\d{7,14}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateParty(party: Party): PartyErrors {
  const errors: PartyErrors = {}

  const name = party.name.trim()
  if (name.length < 3 || name.length > 100) {
    errors.name = 'Enter a name of 3 to 100 characters.'
  }
  if (party.address.trim() === '') {
    errors.address = 'Enter the street and number.'
  }
  if (party.postalCode.trim() === '') {
    errors.postalCode = 'Enter the postal code.'
  }
  if (party.city.trim() === '') {
    errors.city = 'Enter the city.'
  }
  if (countryName(party.country) === undefined) {
    errors.country = 'Choose a country from the list.'
  }
  if (!E164_PHONE.test(party.phone.trim())) {
    errors.phone = 'Use the international format without spaces, for example +48123456789.'
  }
  if (!EMAIL.test(party.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  return errors
}
