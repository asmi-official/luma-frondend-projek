import { Check } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { DebitNoteDetail } from '../../api/debitNote'
import type { PromoUsage, TradePromo } from '../../api/tradePromo'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import { formatBenefit, sumClaims } from '../trade-promo/promoText'
import { ClaimOrdersField } from './ClaimOrdersField'
import { useNoteAction } from './useNoteAction'

type ClaimFormProps = {
  title: string
  submitLabel: string
  promo: Pick<TradePromo, 'form' | 'free_product'>
  unit: string
  usages: PromoUsage[]
  canClaim: (usage: PromoUsage) => boolean
  onSend: (usage_ids: string[]) => Promise<DebitNoteDetail>
  onClose: () => void
  onSent: (note: DebitNoteDetail) => void
  /** Shown above the orders */
  lead?: ReactNode
  /** Until when what is left out can still be claimed */
  children?: ReactNode
}

/** Which Sales Orders are claimed, for a new debit note and for one that is changed */
export function ClaimForm({ title, submitLabel, promo, unit, usages, canClaim, onSend, onClose, onSent, lead, children }: ClaimFormProps) {
  const claimable = usages.filter(canClaim)
  const [picked, setPicked] = useState(() => claimable.map(({ id }) => id))
  const [isMissing, setIsMissing] = useState(false)
  const send = useNoteAction(onSend, onSent)
  const claimed = claimable.filter(({ id }) => picked.includes(id))
  const money = claimed.reduce((sum, { claim }) => sum + claim.amount, 0)

  return (
    <FormDrawer
      open
      onClose={onClose}
      title={title}
      width={520}
      onSubmit={(event) => {
        event.preventDefault()
        setIsMissing(claimed.length === 0)
        if (claimed.length > 0) send.mutate(claimed.map(({ id }) => id))
      }}
      submitLabel={send.isPending ? 'Mengirim...' : submitLabel}
      isSaving={send.isPending}
    >
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Klaim gagal dikirim. Silakan coba lagi.') : null} />
      {lead}
      <LabeledField label="SO yang diklaim" error={isMissing && claimed.length === 0 ? 'Pilih minimal satu Sales Order' : undefined}>
        <ClaimOrdersField promo={promo} unit={unit} usages={usages} canClaim={canClaim} value={picked} onChange={setPicked} />
      </LabeledField>
      <div className="flex w-full items-start justify-between gap-4 rounded-xl border border-[#ebedf1] px-4 py-3 text-sm font-semibold text-[#20242d]">
        <span>Diklaim</span>
        <span className="text-right">
          {formatBenefit(promo, sumClaims(promo, claimed))}
          {promo.form === 'goods' && <span className="block text-[13px] font-normal text-[#6a7789]">atau {formatRupiahWithPrefix(money)}</span>}
        </span>
      </div>
      <ProofList count={claimed.length} />
      <InfoNote title="Harga jualmu disembunyikan">Supplier hanya melihat nomor SO, nama customer, jumlah barang, dan yang diklaim.</InfoNote>
      {children}
    </FormDrawer>
  )
}

function ProofList({ count }: { count: number }) {
  return (
    <section className="flex w-full flex-col gap-2 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5] text-[#20242d]">
      <h3 className="font-semibold">Bukti yang ikut terkirim</h3>
      <ul className="flex flex-col gap-1.5">
        {['Surat Promo yang sudah disetujui', `Rincian pemakaian ${count} SO`, 'Bukti barang diterima tiap SO, tanpa harga'].map((text) => (
          <li key={text} className="flex items-start gap-2">
            <Check size={16} className="mt-0.5 shrink-0 text-[#149042]" />
            {text}
          </li>
        ))}
      </ul>
    </section>
  )
}
