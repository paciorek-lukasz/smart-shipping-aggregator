import { useEffect, useRef, useState } from 'react'
import type { PickupPoint } from '../api/quotes'
import { buildMapUrl } from '../domain/map'

interface Props {
  points: PickupPoint[]
  selectedIndex: number
  // Country used for the map when a point does not carry its own.
  fallbackCountry: string
  onSelect: (index: number) => void
  onClose: () => void
}

export function PickupDialog({ points, selectedIndex, fallbackCountry, onSelect, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [highlighted, setHighlighted] = useState(selectedIndex)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null || dialog.open) {
      return
    }
    if (typeof dialog.showModal === 'function') {
      dialog.showModal()
    } else {
      dialog.setAttribute('open', '')
    }
  }, [])

  const point = points[highlighted]
  if (point === undefined) {
    return null
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="pickup-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === dialogRef.current) {
          dialogRef.current?.close()
        }
      }}
    >
      <div className="dialog-body">
        <h3 id="pickup-dialog-title">Choose a pickup point</h3>
        <div className="dialog-layout">
          <ul className="pickup-list">
            {points.map((candidate, index) => (
              <li key={`${candidate.name}-${index}`}>
                <button
                  type="button"
                  className={`pickup-option${index === highlighted ? ' selected' : ''}`}
                  aria-pressed={index === highlighted}
                  onClick={() => setHighlighted(index)}
                >
                  <span className="pickup-name">{candidate.name}</span>
                  <span className="pickup-address">
                    {candidate.address.address}, {candidate.address.city}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <iframe
            className="pickup-map"
            loading="lazy"
            title={`Map showing ${point.name}`}
            src={buildMapUrl(
              { address: point.address.address, city: point.address.city, country: point.address.country ?? '' },
              fallbackCountry,
            )}
          />
        </div>
        <div className="actions">
          <button type="button" className="button" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="button primary"
            onClick={() => {
              onSelect(highlighted)
              dialogRef.current?.close()
            }}
          >
            Select this point
          </button>
        </div>
      </div>
    </dialog>
  )
}
