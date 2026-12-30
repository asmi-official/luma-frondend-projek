import type { ArrivalPayload } from '../../api/purchaseOrder'
import type { Pack } from '../../utils/pack'

/** One material of the order that can still arrive */
export type ExpectedGoods = Pack & { id: string; name: string; unit: string; note: string; rest: number }

/** What came of one material, bad ones included */
export type ArrivedLine = {
  arrived: number
  /** Null until the team says something was refused */
  rejected: number | null
  reason: string
  /** What happens to more than was ordered; null until it is chosen */
  extra: 'return' | 'bonus' | null
}

export const allArrived = ({ rest }: Pick<ExpectedGoods, 'rest'>): ArrivedLine => ({ arrived: rest, rejected: null, reason: '', extra: null })

/** Amounts have two decimals, which are not exact in a computer */
const round = (value: number) => Math.round(value * 100) / 100

/** Good goods fill the order first; what is left of them is over */
export function splitArrival({ rest }: Pick<ExpectedGoods, 'rest'>, { arrived, rejected, extra }: ArrivedLine) {
  const good = round(Math.max(0, arrived - (rejected ?? 0)))
  const accepted = Math.min(good, rest)
  const over = round(good - accepted)
  return { accepted, over, missing: round(rest - accepted), stocked: round(accepted + (extra === 'bonus' ? over : 0)) }
}

/** Why one material cannot be saved yet, or null */
export function lineProblem(goods: Pick<ExpectedGoods, 'name' | 'rest'>, line: ArrivedLine) {
  if ((line.rejected ?? 0) > line.arrived) return `Yang ditolak dari ${goods.name} lebih banyak dari yang datang`
  if (line.rejected && !line.reason.trim()) return `Alasan ditolak untuk ${goods.name} wajib diisi`
  if (splitArrival(goods, line).over > 0 && !line.extra) return `Pilih yang lebih dari ${goods.name} dikembalikan atau bonus`
  return null
}

export const toArrivalItems = (goods: ExpectedGoods[], lines: Record<string, ArrivedLine>): ArrivalPayload['items'] =>
  goods.flatMap((item) => {
    const { arrived, rejected, reason, extra } = lines[item.id]
    if (arrived <= 0) return []
    return [
      {
        item_id: item.id,
        quantity: arrived,
        ...(rejected && { rejected, reject_reason: reason.trim() }),
        ...(splitArrival(item, lines[item.id]).over > 0 && { extra: extra! }),
      },
    ]
  })
