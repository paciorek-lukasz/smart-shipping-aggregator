import { useMemo, useState } from 'react'
import { buildQuotesRequest, type DeliveryType, type QuoteOption } from '../api/quotes'
import { capitalise, formatDeliveryWindow, formatPrice } from '../format'
import { countryName, type Party } from '../domain/party'
import type { Step } from '../domain/wizard'
import { useQuotes } from '../hooks/useQuotes'
import { PickupDialog } from './PickupDialog'

interface Props {
  sender: Party
  recipient: Party
  deliveryType: DeliveryType
  onEdit: (step: Step) => void
  onRestart: () => void
}

export function SummaryStep({ sender, recipient, deliveryType, onEdit, onRestart }: Props) {
  const request = useMemo(
    () => buildQuotesRequest(sender, recipient, deliveryType),
    [sender, recipient, deliveryType],
  )
  const { state, retry } = useQuotes(request)

  return (
    <section className="card" aria-labelledby="step-heading">
      <h2 id="step-heading" tabIndex={-1}>
        Delivery options
      </h2>

      <div className="parties">
        <PartySummary title="Sender" party={sender} onEdit={() => onEdit('sender')} />
        <PartySummary title="Recipient" party={recipient} onEdit={() => onEdit('recipient')} />
      </div>

      <div aria-live="polite">
        {state.status === 'loading' && (
          <p className="status" role="status">
            <span className="spinner" aria-hidden="true" /> Loading quotes…
          </p>
        )}
        {state.status === 'error' && (
          <div className="alert" role="alert">
            <p>{state.message}</p>
            <button type="button" className="button" onClick={retry}>
              Try again
            </button>
          </div>
        )}
        {state.status === 'success' &&
          (state.quotes.options.length === 0 ? (
            <p className="status">No carrier can deliver this parcel. Try changing the addresses.</p>
          ) : (
            <QuoteList options={state.quotes.options} fallbackCountry={recipient.country} />
          ))}
      </div>

      <div className="actions">
        <button type="button" className="button" onClick={onRestart}>
          Start over
        </button>
      </div>
    </section>
  )
}

function PartySummary({ title, party, onEdit }: { title: string; party: Party; onEdit: () => void }) {
  return (
    <div className="party">
      <div className="party-header">
        <h3>{title}</h3>
        <button type="button" className="link-button" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>
          Edit
        </button>
      </div>
      <p className="party-name">{party.name}</p>
      <p>{party.address}</p>
      <p>
        {party.postalCode} {party.city}, {countryName(party.country) ?? party.country}
      </p>
      <p>{party.phone}</p>
      <p>{party.email}</p>
    </div>
  )
}

function QuoteList({ options, fallbackCountry }: { options: QuoteOption[]; fallbackCountry: string }) {
  const [selected, setSelected] = useState(0)
  const [pickupChoice, setPickupChoice] = useState<Record<number, number>>({})
  const [dialogFor, setDialogFor] = useState<number | null>(null)

  const dialogOption = dialogFor === null ? undefined : options[dialogFor]

  return (
    <>
      <fieldset className="quotes">
        <legend className="visually-hidden">Choose a delivery option</legend>
        {options.map((option, index) => {
          const point = option.pickup_point[pickupChoice[index] ?? 0]
          const window = formatDeliveryWindow(option.delivery_timeslots[0])
          return (
            <div key={option.option_id} className={`quote${selected === index ? ' selected' : ''}`}>
              <label className="quote-main">
                <input
                  type="radio"
                  name="quote"
                  checked={selected === index}
                  onChange={() => setSelected(index)}
                />
                <span className="quote-carrier">{capitalise(option.carrier_product)}</span>
                <span className="quote-price">{formatPrice(option.price, option.currency)}</span>
                <span className="quote-details">
                  {option.delivery_type === 'DELIVERY_TYPE_HOME_DELIVERY' ? 'Home delivery' : 'Pickup point'}
                  {window && ` · ${window}`}
                </span>
              </label>
              {point !== undefined && (
                <div className="quote-pickup">
                  <p>
                    <strong>{point.name}</strong>
                    <br />
                    {point.address.address}, {point.address.city}
                  </p>
                  <button type="button" className="link-button" onClick={() => setDialogFor(index)}>
                    Change pickup point
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </fieldset>

      {dialogFor !== null && dialogOption !== undefined && (
        <PickupDialog
          points={dialogOption.pickup_point}
          selectedIndex={pickupChoice[dialogFor] ?? 0}
          fallbackCountry={fallbackCountry}
          onSelect={(pointIndex) => setPickupChoice((current) => ({ ...current, [dialogFor]: pointIndex }))}
          onClose={() => setDialogFor(null)}
        />
      )}
    </>
  )
}
