import { useMutation } from '@tanstack/react-query'
import { downloadUsageProof, type DebitNoteDetail } from '../../api/debitNote'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatQuantity } from '../../utils/quantity'
import { FormErrorMessage } from '../global/FormDrawer'
import { claimedBenefit, formatBenefit } from '../trade-promo/promoText'

/** The orders in the claim, each with the proof the supplier can open too */
export function NoteOrders({ note }: { note: DebitNoteDetail }) {
  const proof = useMutation({ mutationFn: (usage: DebitNoteDetail['usages'][number]) => downloadUsageProof(note, usage) })
  const { promo } = note
  if (!promo || note.usages.length === 0) return null
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">SO yang diklaim</h3>
      <ul className="flex flex-col divide-y divide-[#f0f1f5]">
        {note.usages.map((usage) => (
          <li key={usage.id} className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
            <span className="min-w-0 break-words">
              <span className="block font-medium text-[#20242d]">{usage.customer}</span>
              <span className="text-[#6a7789]">{usage.so_no}, {formatQuantity(usage.bought_quantity)} {promo.products[0].unit}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end">
              <span className="font-semibold text-[#20242d]">{formatBenefit(promo, claimedBenefit(promo, usage))}</span>
              <button type="button" disabled={proof.isPending} onClick={() => proof.mutate(usage)} className="font-semibold text-[#4e5bd6] hover:underline disabled:opacity-60">
                {proof.isPending && proof.variables.id === usage.id ? 'Mengunduh...' : 'Unduh bukti'}
              </button>
            </span>
          </li>
        ))}
      </ul>
      <FormErrorMessage message={proof.isError ? getApiErrorMessage(proof.error, 'Bukti gagal diunduh. Silakan coba lagi.') : null} />
    </section>
  )
}
