import { countryName } from './party'

interface MapAddress {
  address: string
  city: string
  country: string
}

// Embeds a map for a pickup point. The country comes from the point itself, falling back to
// the country of the recipient, so points outside Poland are not searched for in Poland.
export function buildMapUrl(point: MapAddress, fallbackCountry: string | undefined): string {
  const country = countryName(point.country) ?? (fallbackCountry ? countryName(fallbackCountry) : undefined)
  const query = [point.address, point.city, country].filter(Boolean).join(', ')
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed&z=15`
}
