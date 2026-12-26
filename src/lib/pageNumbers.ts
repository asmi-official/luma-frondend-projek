/** Page buttons to show: first, last and the pages around the current one; null is a gap ("…") */
export function pageNumbers(page: number, totalPages: number): (number | null)[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)
  const start = Math.min(Math.max(page - 1, 2), totalPages - 4)
  const from = page <= 4 ? 2 : start
  const to = page <= 4 ? 5 : page >= totalPages - 3 ? totalPages - 1 : page + 1
  const middle = Array.from({ length: to - from + 1 }, (_, index) => from + index)
  return [1, ...(from > 2 ? [null] : []), ...middle, ...(to < totalPages - 1 ? [null] : []), totalPages]
}
