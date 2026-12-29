/** Rounds a chart's top value up to a tidy number so the gridlines land on round values, e.g. 9.6jt -> 12jt with 4 steps */
export function niceMax(maxValue: number, steps = 4) {
  if (maxValue <= 0) return steps
  const rawStep = maxValue / steps
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = [1, 2, 2.5, 3, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= rawStep) ?? rawStep
  return step * steps
}

/** Round gridlines from the lowest to the highest value. They start at 0, unless a day with a refund ends below it */
export function axisTicks(values: number[], steps = 4) {
  const [lowest, highest] = [Math.min(...values, 0), Math.max(...values, 0)]
  const step = niceMax(highest - lowest, steps) / steps
  const first = Math.floor(lowest / step)
  const count = lowest < 0 ? Math.ceil(highest / step) - first : steps
  return Array.from({ length: count + 1 }, (_, i) => (first + i) * step)
}

/** Indexes of the x labels to draw so they never crowd, always keeping the first and last */
export function pickLabelIndexes(count: number, maxLabels: number) {
  if (count <= maxLabels) return new Set(Array.from({ length: count }, (_, i) => i))
  const every = Math.ceil((count - 1) / (maxLabels - 1))
  const indexes = new Set<number>()
  for (let i = 0; i < count; i += every) indexes.add(i)
  // The last label replaces the one before it when the two would touch
  const lastRegular = Math.floor((count - 1) / every) * every
  if (lastRegular > 0 && count - 1 - lastRegular < every * 0.8) indexes.delete(lastRegular)
  indexes.add(count - 1)
  return indexes
}
