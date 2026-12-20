import type { ReactNode } from 'react'
import { DELIVERY_TYPE_LABELS, type DeliveryType } from '../api/quotes'
import { HomeIcon, LockerIcon } from './Icons'

interface Props {
  value: DeliveryType
  onChange: (value: DeliveryType) => void
  onNext: () => void
}

const OPTIONS: { value: DeliveryType; title: string; description: string; icon: ReactNode }[] = [
  {
    value: 'DELIVERY_TYPE_HOME_DELIVERY',
    title: DELIVERY_TYPE_LABELS.DELIVERY_TYPE_HOME_DELIVERY,
    description: 'The courier brings the parcel to the recipient’s address.',
    icon: <HomeIcon />,
  },
  {
    value: 'DELIVERY_TYPE_PICKUP',
    title: DELIVERY_TYPE_LABELS.DELIVERY_TYPE_PICKUP,
    description: 'The recipient collects the parcel from a locker or service point.',
    icon: <LockerIcon />,
  },
]

export function DeliveryStep({ value, onChange, onNext }: Props) {
  return (
    <section className="card" aria-labelledby="step-heading">
      <h2 id="step-heading" tabIndex={-1}>
        How should the parcel be delivered?
      </h2>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onNext()
        }}
      >
        <fieldset className="choice-group">
          <legend className="visually-hidden">Delivery type</legend>
          {OPTIONS.map((option) => (
            <label key={option.value} className="choice">
              <input
                type="radio"
                name="delivery-type"
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
              />
              <span className="choice-body">
                {option.icon}
                <span className="choice-title">{option.title}</span>
                <span className="choice-description">{option.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="actions">
          <button type="submit" className="button primary">
            Continue
          </button>
        </div>
      </form>
    </section>
  )
}
