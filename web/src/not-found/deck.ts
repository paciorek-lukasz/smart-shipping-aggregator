function swapItems<T>(items: T[], first: number, second: number): void {
  const firstItem = items[first] as T
  items[first] = items[second] as T
  items[second] = firstItem
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = items.slice()
  for (let position = copy.length - 1; position > 0; position--) {
    swapItems(copy, position, Math.floor(random() * (position + 1)))
  }
  return copy
}

// Hands out every joke once, in random order, before any repeats. A new round never starts
// with the joke that ended the previous one.
export function createJokeDeck(jokes: readonly string[], random: () => number = Math.random) {
  let deck: string[] = []
  let lastShown: string | undefined

  return {
    next(): string {
      if (deck.length === 0) {
        deck = shuffled(jokes, random)
        const nextToBeShown = deck.length - 1
        if (deck.length > 1 && deck[nextToBeShown] === lastShown) {
          swapItems(deck, 0, nextToBeShown)
        }
      }
      lastShown = deck.pop() as string
      return lastShown
    },
  }
}
