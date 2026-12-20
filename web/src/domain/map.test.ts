import { describe, expect, it } from 'vitest'
import { buildMapUrl } from './map'

describe('buildMapUrl', () => {
  it('uses the country of the pickup point address', () => {
    const url = new URL(buildMapUrl({ address: 'Marienplatz 1', city: 'Munich', country: 'DE' }, 'PL'))
    expect(url.searchParams.get('q')).toBe('Marienplatz 1, Munich, Germany')
    expect(url.searchParams.get('output')).toBe('embed')
  })

  it('falls back to the given country when the point has none', () => {
    const url = new URL(buildMapUrl({ address: 'Prosta 1', city: 'Warszawa', country: '' }, 'PL'))
    expect(url.searchParams.get('q')).toBe('Prosta 1, Warszawa, Poland')
  })

  it('leaves the country out when it is unknown', () => {
    const url = new URL(buildMapUrl({ address: 'Prosta 1', city: 'Warszawa', country: '' }, undefined))
    expect(url.searchParams.get('q')).toBe('Prosta 1, Warszawa')
  })
})
