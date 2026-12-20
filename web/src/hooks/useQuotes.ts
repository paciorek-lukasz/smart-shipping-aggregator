import { useEffect, useMemo, useState } from 'react'
import { fetchQuotes, QuotesError, type QuotesRequest, type QuotesResponse } from '../api/quotes'

export type QuotesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; quotes: QuotesResponse }

interface Outcome {
  key: string
  state: QuotesState
}

// Loads quotes for a request and again whenever it changes or retry() is called.
// A result only counts while its key matches the current request, so stale results never show.
export function useQuotes(request: QuotesRequest): { state: QuotesState; retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const key = useMemo(() => `${attempt}:${JSON.stringify(request)}`, [attempt, request])

  useEffect(() => {
    const controller = new AbortController()
    fetchQuotes(request, controller.signal)
      .then((quotes) => setOutcome({ key, state: { status: 'success', quotes } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }
        const message =
          error instanceof QuotesError ? error.message : 'Something went wrong while loading the quotes.'
        setOutcome({ key, state: { status: 'error', message } })
      })
    return () => controller.abort()
  }, [key, request])

  const state: QuotesState = outcome?.key === key ? outcome.state : { status: 'loading' }
  return { state, retry: () => setAttempt((value) => value + 1) }
}
