import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NotFound } from './NotFound'
import { NOT_FOUND_JOKES } from './jokes'

describe('NotFound', () => {
  it('shows the message, a joke and a way back', () => {
    render(<NotFound />)
    expect(screen.getByRole('heading', { name: "This page isn't here" })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to the app/ })).toHaveAttribute('href', '/')
    const joke = screen.getByRole('blockquote')
    expect(NOT_FOUND_JOKES).toContain(joke.textContent)
  })

  it('shows a different joke each time the button is pressed', async () => {
    const user = userEvent.setup()
    render(<NotFound />)
    const seen = [screen.getByRole('blockquote').textContent]
    for (let i = 0; i < 5; i++) {
      await user.click(screen.getByRole('button', { name: 'Another joke' }))
      seen.push(screen.getByRole('blockquote').textContent)
    }
    expect(new Set(seen).size).toBe(seen.length)
  })
})
