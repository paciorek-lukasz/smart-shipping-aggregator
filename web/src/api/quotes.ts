import type { Party } from '../domain/party'

export type DeliveryType = 'DELIVERY_TYPE_HOME_DELIVERY' | 'DELIVERY_TYPE_PICKUP'

export const DELIVERY_TYPE_LABELS: Record<DeliveryType, string> = {
  DELIVERY_TYPE_HOME_DELIVERY: 'Home delivery',
  DELIVERY_TYPE_PICKUP: 'Pickup point',
}

interface ApiAddress {
  address: string
  postal_code: string
  city: string
  country: string
}

interface ApiParty {
  name: string
  address: ApiAddress
  phone: string
  email: string
}

export interface QuotesRequest {
  sender: ApiParty
  recipient: ApiParty
  delivery_type: DeliveryType
}

export interface PickupPoint {
  pickup_point_id?: string
  name: string
  address: { address: string; city: string; country?: string }
}

export interface DeliveryTimeslot {
  start: string
  end: string
}

export interface QuoteOption {
  option_id: number
  carrier_product: string
  // Price in minor units (grosze, cents).
  price: number
  currency: string
  delivery_type: DeliveryType
  delivery_timeslots: DeliveryTimeslot[]
  pickup_point: PickupPoint[]
}

export interface QuotesResponse {
  options: QuoteOption[]
}

export class QuotesError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'QuotesError'
  }
}

function toApiParty(party: Party): ApiParty {
  return {
    name: party.name.trim(),
    address: {
      address: party.address.trim(),
      postal_code: party.postalCode.trim(),
      city: party.city.trim(),
      country: party.country,
    },
    phone: party.phone.trim(),
    email: party.email.trim(),
  }
}

export function buildQuotesRequest(sender: Party, recipient: Party, deliveryType: DeliveryType): QuotesRequest {
  return {
    sender: toApiParty(sender),
    recipient: toApiParty(recipient),
    delivery_type: deliveryType,
  }
}

async function describeRejection(response: Response): Promise<string> {
  if (response.status === 400) {
    try {
      const body: unknown = await response.json()
      if (body !== null && typeof body === 'object') {
        const messages = Object.values(body).filter((value): value is string => typeof value === 'string')
        if (messages.length > 0) {
          return `The server rejected the data: ${messages.join('; ')}.`
        }
      }
    } catch {
      // Fall through to the generic message.
    }
    return 'The server rejected the data. Check the sender and recipient details.'
  }
  return `The server could not prepare the quotes (error ${response.status}). Try again in a moment.`
}

export async function fetchQuotes(request: QuotesRequest, signal?: AbortSignal): Promise<QuotesResponse> {
  let response: Response
  try {
    response = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new QuotesError('Could not reach the server. Check your connection and try again.')
  }

  if (!response.ok) {
    throw new QuotesError(await describeRejection(response))
  }

  const body = (await response.json()) as { options?: QuoteOption[] | null }
  const options = (body.options ?? []).map((option) => ({
    ...option,
    delivery_timeslots: option.delivery_timeslots ?? [],
    pickup_point: option.pickup_point ?? [],
  }))
  return { options }
}
