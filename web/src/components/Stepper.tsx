import { STEPS, type Step } from '../domain/wizard'

const LABELS: Record<Step, string> = {
  delivery: 'Delivery type',
  sender: 'Sender',
  recipient: 'Recipient',
  summary: 'Quotes',
}

interface Props {
  current: Step
  furthest: number
  onSelect: (step: Step) => void
}

export function Stepper({ current, furthest, onSelect }: Props) {
  return (
    <nav aria-label="Progress">
      <ol className="stepper">
        {STEPS.map((step, index) => {
          const isCurrent = step === current
          const reachable = index <= furthest && !isCurrent
          const state = isCurrent ? 'current' : index <= furthest ? 'done' : 'todo'
          const content = (
            <>
              <span className="step-number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="step-label">{LABELS[step]}</span>
            </>
          )
          return (
            <li key={step} className={`step step-${state}`} aria-current={isCurrent ? 'step' : undefined}>
              {reachable ? (
                <button type="button" className="step-button" onClick={() => onSelect(step)}>
                  {content}
                </button>
              ) : (
                <span className="step-button">{content}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
