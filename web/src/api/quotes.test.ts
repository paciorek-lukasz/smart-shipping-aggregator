import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildQuotesRequest, fetchQuotes, QuotesError } from './quotes'
import type { Party } from '../domain/party'

const sender: Party = {
  name: 'Jan Kowalski',
  address: 'ul. Prosta 1',
  postalCode: '00-001',
  city: 'Warszawa',
  country: 'PL',
  phone: '+48123456789',
  email: 'jan@example.com',
}
const recipient: Party = { ...sender, name: 'Anna Nowak', city: 'Gdańsk', postalCode: '80-001' }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('buildQuotesRequest', () => {
  it('maps both parties and the delivery type to the API shape', () => {
    const request = buildQuotesRequest(sender, recipient, 'DELIVERY_TYPE_PICKUP')
    expect(request).toEqual({
      sender: {
        name: 'Jan Kowalski',
        address: {
          address: 'ul. Prosta 1',
          postal_code: '00-001',
          city: 'Warszawa',
          country: 'PL',
        },
        phone: '+48123456789',
        email: 'jan@example.com',
      },
      recipient: {
        name: 'Anna Nowak',
        address: {
          address: 'ul. Prosta 1',
          postal_code: '80-001',
          city: 'Gdańsk',
          country: 'PL',
        },
        phone: '+48123456789',
        email: 'jan@example.com',
      },
      delivery_type: 'DELIVERY_TYPE_PICKUP',
    })
  })

  it('trims surrounding whitespace', () => {
    const request = buildQuotesRequest({ ...sender, name: '  Jan Kowalski ' }, recipient, 'DELIVERY_TYPE_HOME_DELIVERY')
    expect(request.sender.name).toBe('Jan Kowalski')
  })
})

describe('fetchQuotes', () => {
  const request = buildQuotesRequest(sender, recipient, 'DELIVERY_TYPE_HOME_DELIVERY')

  it('posts JSON to the relative /api/quotes path and returns the options', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ options: [{ option_id: 1, carrier_product: 'dpd', price: 1299, currency: 'PLN', delivery_type: 'DELIVERY_TYPE_HOME_DELIVERY', delivery_timeslots: [], pickup_point: null }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const response = await fetchQuotes(request)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/quotes')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual(request)
    expect(response.options).toHaveLength(1)
    expect(response.options[0]?.pickup_point).toEqual([])
  })

  it('turns a null options list into an empty list', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"options":null}', { status: 200 })))
    const response = await fetchQuotes(request)
    expect(response.options).toEqual([])
  })

  it('reports the validation messages sent by the server', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ 'sender.phone': 'invalid phone number' }), { status: 400 })),
    )
    await expect(fetchQuotes(request)).rejects.toMatchObject({
      name: 'QuotesError',
      message: expect.stringContaining('invalid phone number'),
    })
  })

  it('reports a generic message for other server errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('boom', { status: 500 })))
    await expect(fetchQuotes(request)).rejects.toBeInstanceOf(QuotesError)
  })

  it('reports an unreachable server', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(fetchQuotes(request)).rejects.toMatchObject({
      message: expect.stringMatching(/reach/i),
    })
  })

  it('passes the abort signal on to fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"options":[]}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()
    await fetchQuotes(request, controller.signal)
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.signal).toBe(controller.signal)
  })
})
