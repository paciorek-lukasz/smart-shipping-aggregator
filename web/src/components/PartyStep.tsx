import { useRef, useState, type FormEvent } from 'react'
import { COUNTRIES, validateParty, type Party, type PartyErrors, type PartyField } from '../domain/party'

interface Props {
  title: string
  // Used to build unique element ids and autocomplete sections, for example "sender".
  idPrefix: string
  initial: Party
  submitLabel: string
  onSubmit: (party: Party) => void
  onBack: () => void
}

interface FieldOptions {
  type?: string
  autoComplete: string
  hint?: string
  wide?: boolean
}

const FIELD_ORDER: PartyField[] = ['name', 'address', 'postalCode', 'city', 'country', 'phone', 'email']

export function PartyStep({ title, idPrefix, initial, submitLabel, onSubmit, onBack }: Props) {
  const [party, setParty] = useState<Party>(initial)
  const [errors, setErrors] = useState<PartyErrors>({})
  const formRef = useRef<HTMLFormElement>(null)

  function update(field: PartyField, value: string) {
    setParty((current) => ({ ...current, [field]: value }))
    if (errors[field] !== undefined) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validateParty(party)
    setErrors(found)
    const firstInvalid = FIELD_ORDER.find((field) => found[field] !== undefined)
    if (firstInvalid === undefined) {
      onSubmit(party)
      return
    }
    formRef.current?.querySelector<HTMLElement>(`#${idPrefix}-${firstInvalid}`)?.focus()
  }

  function renderField(name: PartyField, label: string, options: FieldOptions) {
    const id = `${idPrefix}-${name}`
    const error = errors[name]
    const describedBy = [options.hint ? `${id}-hint` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(' ')
    return (
      <div className={`field${options.wide ? ' field-wide' : ''}`}>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          name={id}
          type={options.type ?? 'text'}
          value={party[name]}
          autoComplete={`section-${idPrefix} ${options.autoComplete}`}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => update(name, event.target.value)}
        />
        {options.hint && (
          <p id={`${id}-hint`} className="hint">
            {options.hint}
          </p>
        )}
        {error && (
          <p id={`${id}-error`} className="error-text">
            {error}
          </p>
        )}
      </div>
    )
  }

  const countryId = `${idPrefix}-country`

  return (
    <section className="card" aria-labelledby="step-heading">
      <h2 id="step-heading" tabIndex={-1}>
        {title}
      </h2>
      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {renderField('name', 'Full name', { autoComplete: 'name', wide: true })}
          {renderField('address', 'Street and number', { autoComplete: 'street-address', wide: true })}
          {renderField('postalCode', 'Postal code', { autoComplete: 'postal-code' })}
          {renderField('city', 'City', { autoComplete: 'address-level2' })}
          <div className="field field-wide">
            <label htmlFor={countryId}>Country</label>
            <select
              id={countryId}
              name={countryId}
              value={party.country}
              autoComplete={`section-${idPrefix} country`}
              aria-invalid={errors.country !== undefined}
              onChange={(event) => update('country', event.target.value)}
            >
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
            {errors.country && <p className="error-text">{errors.country}</p>}
          </div>
          {renderField('phone', 'Phone', {
            type: 'tel',
            autoComplete: 'tel',
            hint: 'International format, for example +48123456789.',
          })}
          {renderField('email', 'Email', { type: 'email', autoComplete: 'email' })}
        </div>
        <div className="actions">
          <button type="button" className="button" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="button primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </section>
  )
}
