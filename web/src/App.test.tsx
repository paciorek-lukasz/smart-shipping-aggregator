import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from './App'

type User = ReturnType<typeof userEvent.setup>

const quotesResponse = {
  options: [
    {
      option_id: 1,
      carrier_product: 'dpd classic',
      price: 1299,
      currency: 'PLN',
      delivery_type: 'DELIVERY_TYPE_HOME_DELIVERY',
      delivery_timeslots: [{ start: '2026-01-05T08:00:00Z', end: '2026-01-07T18:00:00Z' }],
      pickup_point: null,
    },
    {
      option_id: 2,
      carrier_product: 'inpost locker',
      price: 899,
      currency: 'PLN',
      delivery_type: 'DELIVERY_TYPE_PICKUP',
      delivery_timeslots: [{ start: '2026-01-06T08:00:00Z', end: '2026-01-08T18:00:00Z' }],
      pickup_point: [
        { name: 'Locker WAW01', address: { address: 'Prosta 1', city: 'Warszawa' } },
        { name: 'Locker WAW02', address: { address: 'Krotka 2', city: 'Warszawa' } },
      ],
    },
  ],
}

function respondWith(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

async function fillParty(user: User, name: string) {
  await user.type(screen.getByLabelText('Full name'), name)
  await user.type(screen.getByLabelText('Street and number'), 'ul. Prosta 1')
  await user.type(screen.getByLabelText('Postal code'), '00-001')
  await user.type(screen.getByLabelText('City'), 'Warszawa')
  await user.type(screen.getByLabelText('Phone'), '+48123456789')
  await user.type(screen.getByLabelText('Email'), 'person@example.com')
}

async function reachSummary(user: User) {
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  await fillParty(user, 'Jan Kowalski')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  await fillParty(user, 'Anna Nowak')
  await user.click(screen.getByRole('button', { name: 'Get quotes' }))
}

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn().mockImplementation(() => Promise.resolve(respondWith(quotesResponse)))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function lastRequestBody() {
  const call = fetchMock.mock.calls.at(-1) as [string, RequestInit]
  return JSON.parse(call[1].body as string)
}

describe('unknown addresses', () => {
  it('show the 404 page instead of the wizard', () => {
    render(<App pathname="/does-not-exist" />)
    expect(screen.getByRole('heading', { name: "This page isn't here" })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'How should the parcel be delivered?' })).not.toBeInTheDocument()
  })

  it('still show the wizard on the home address', () => {
    render(<App pathname="/" />)
    expect(screen.getByRole('heading', { name: 'How should the parcel be delivered?' })).toBeInTheDocument()
  })
})

describe('the shipping wizard', () => {
  it('starts on the delivery step with later steps locked', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'How should the parcel be delivered?' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Home delivery/ })).toBeChecked()
    expect(screen.queryByRole('button', { name: /Sender/ })).not.toBeInTheDocument()
  })

  it('blocks the sender step until every field is valid and focuses the first problem', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    expect(screen.getByLabelText('Full name')).toHaveFocus()
    expect(screen.getByLabelText('Full name')).toBeInvalid()
    expect(screen.getByText('Enter a name of 3 to 100 characters.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Who is sending the parcel?' })).toBeInTheDocument()
  })

  it('keeps the entered data when going back', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await fillParty(user, 'Jan Kowalski')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.click(screen.getByRole('button', { name: 'Back' }))

    expect(screen.getByLabelText('Full name')).toHaveValue('Jan Kowalski')
  })

  it('requests quotes for the chosen delivery type and lists the options', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('radio', { name: /Pickup point/ }))
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await fillParty(user, 'Jan Kowalski')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await fillParty(user, 'Anna Nowak')
    await user.click(screen.getByRole('button', { name: 'Get quotes' }))

    expect(await screen.findByText('Dpd classic')).toBeInTheDocument()
    expect(screen.getByText('12.99 PLN')).toBeInTheDocument()
    expect(screen.getByText(/2026-01-05 – 2026-01-07/)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(lastRequestBody().delivery_type).toBe('DELIVERY_TYPE_PICKUP')
    expect(lastRequestBody().recipient.name).toBe('Anna Nowak')
  })

  it('shows the server error and retries on request', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(respondWith({ 'sender.phone': 'invalid phone number' }, 400))
      .mockResolvedValueOnce(respondWith(quotesResponse))
    await reachSummary(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('invalid phone number')
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Dpd classic')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('goes back to the summary after editing a party and loads fresh quotes', async () => {
    const user = userEvent.setup()
    await reachSummary(user)
    await screen.findByText('Dpd classic')

    await user.click(screen.getByRole('button', { name: 'Edit sender' }))
    const name = screen.getByLabelText('Full name')
    await user.clear(name)
    await user.type(name, 'Piotr Zielinski')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Piotr Zielinski')).toBeInTheDocument()
    await screen.findByText('Dpd classic')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(lastRequestBody().sender.name).toBe('Piotr Zielinski')
  })

  it('lets the user choose another pickup point from the dialog', async () => {
    const user = userEvent.setup()
    await reachSummary(user)
    await screen.findByText('Inpost locker')
    expect(screen.getByText('Locker WAW01')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Change pickup point' }))
    const dialog = screen.getByRole('dialog', { hidden: true })
    await user.click(within(dialog).getByRole('button', { name: /Locker WAW02/ }))
    expect(within(dialog).getByTitle('Map showing Locker WAW02')).toHaveAttribute(
      'src',
      expect.stringContaining('Poland'),
    )
    await user.click(within(dialog).getByRole('button', { name: 'Select this point' }))

    expect(screen.queryByText('Locker WAW01')).not.toBeInTheDocument()
    expect(screen.getByText('Locker WAW02')).toBeInTheDocument()
  })

  it('starts over with empty forms', async () => {
    const user = userEvent.setup()
    await reachSummary(user)
    await screen.findByText('Dpd classic')
    await user.click(screen.getByRole('button', { name: 'Start over' }))
    expect(screen.getByRole('heading', { name: 'How should the parcel be delivered?' })).toBeInTheDocument()
  })
})
