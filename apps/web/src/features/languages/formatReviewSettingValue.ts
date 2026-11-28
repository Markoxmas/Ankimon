export function formatMaxNewPerDay(value: number): string {
  return String(value)
}

export function formatIntervalEaseFactor(value: number): string {
  const rounded = Math.round(value * 100) / 100
  return String(rounded)
}