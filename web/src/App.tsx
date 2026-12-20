import { useEffect, useReducer, useRef } from 'react'
import { DeliveryStep } from './components/DeliveryStep'
import { Header } from './components/Header'
import { PartyStep } from './components/PartyStep'
import { Stepper } from './components/Stepper'
import { SummaryStep } from './components/SummaryStep'
import { initialWizardState, wizardReducer } from './domain/wizard'
import { NotFound } from './not-found/NotFound'

// The app has a single screen at "/". Any other address is shown as a 404.
export function App({ pathname = window.location.pathname }: { pathname?: string }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="page">
        {pathname === '/' ? <Wizard /> : <NotFound />}
      </main>
    </>
  )
}

function Wizard() {
  const [state, dispatch] = useReducer(wizardReducer, undefined, initialWizardState)
  const firstRender = useRef(true)

  // Moves keyboard and screen reader focus to the new step heading, but not when the page first loads.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    document.getElementById('step-heading')?.focus()
  }, [state.step])

  return (
    <>
      <Stepper
        current={state.step}
        furthest={state.furthest}
        onSelect={(step) => dispatch({ type: 'goToStep', step })}
      />
      {state.step === 'delivery' && (
        <DeliveryStep
          value={state.deliveryType}
          onChange={(deliveryType) => dispatch({ type: 'chooseDelivery', deliveryType })}
          onNext={() => dispatch({ type: 'submitDelivery' })}
        />
      )}
      {state.step === 'sender' && (
        <PartyStep
          title="Who is sending the parcel?"
          idPrefix="sender"
          initial={state.sender}
          submitLabel={state.returnToSummary ? 'Save' : 'Continue'}
          onSubmit={(party) => dispatch({ type: 'submitSender', party })}
          onBack={() => dispatch({ type: 'back' })}
        />
      )}
      {state.step === 'recipient' && (
        <PartyStep
          title="Who is receiving the parcel?"
          idPrefix="recipient"
          initial={state.recipient}
          submitLabel={state.returnToSummary ? 'Save' : 'Get quotes'}
          onSubmit={(party) => dispatch({ type: 'submitRecipient', party })}
          onBack={() => dispatch({ type: 'back' })}
        />
      )}
      {state.step === 'summary' && (
        <SummaryStep
          sender={state.sender}
          recipient={state.recipient}
          deliveryType={state.deliveryType}
          onEdit={(step) => dispatch({ type: 'goToStep', step })}
          onRestart={() => dispatch({ type: 'restart' })}
        />
      )}
    </>
  )
}
