import { useState } from 'react'
import { createJokeDeck } from './deck'
import { NOT_FOUND_JOKES } from './jokes'

export function NotFound() {
  const [deck] = useState(() => createJokeDeck(NOT_FOUND_JOKES))
  const [joke, setJoke] = useState(() => deck.next())

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1 id="not-found-title">This page isn't here</h1>
      <p className="not-found-lead">
        I checked memory, cache, and under the couch. <code>NullPointerException</code> says it hasn't seen it either.
      </p>
      <blockquote className="not-found-joke" aria-live="polite">{joke}</blockquote>
      <div className="actions not-found-actions">
        <a className="button" href="/">
          ← Back to the app
        </a>
        <button type="button" className="button primary" onClick={() => setJoke(deck.next())}>
          Another joke
        </button>
      </div>
    </section>
  )
}
