function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const a = copy[i] as T
    copy[i] = copy[j] as T
    copy[j] = a
  }
  return copy
}

// Hands out every joke once, in random order, before any repeats. A new round never starts
// with the joke that ended the previous one.
export function createJokeDeck(jokes: readonly string[], random: () => number = Math.random) {
  let deck: string[] = []
  let last: string | undefined

  return {
    next(): string {
      if (deck.length === 0) {
        deck = shuffled(jokes, random)
        const lastIndex = deck.length - 1
        if (deck.length > 1 && deck[lastIndex] === last) {
          const swapped = deck[0] as string
          deck[0] = deck[lastIndex] as string
          deck[lastIndex] = swapped
        }
      }
      last = deck.pop() as string
      return last
    },
  }
}
