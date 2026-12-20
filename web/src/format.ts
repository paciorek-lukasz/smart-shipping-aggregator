export function capitalise(text: string): string {
  return text === '' ? text : text.charAt(0).toUpperCase() + text.slice(1)
}

// The API returns prices in minor units (for example grosze).
export function formatPrice(minorUnits: number, currency: string): string {
  return `${(minorUnits / 100).toFixed(2)} ${currency}`
}

export function formatDeliveryWindow(slot: { start: string; end: string } | undefined): string | undefined {
  if (slot === undefined) {
    return undefined
  }
  return `${slot.start.slice(0, 10)} – ${slot.end.slice(0, 10)}`
}
