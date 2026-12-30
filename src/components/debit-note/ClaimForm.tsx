import { useState, type ReactNode } from 'react'
import type { DebitNoteDetail } from '../../api/debitNote'
import type { PromoUsage, TradePromo } from '../../api/tradePromo'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import { formatBenefit, sumClaims } from '../trade-promo/promoText'
import { ClaimedTotal } from './ClaimedTotal'
import { ClaimOrdersField } from './ClaimOrdersField'
import { ProofList } from './ProofList'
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
      <ClaimedTotal amount={formatBenefit(promo, sumClaims(promo, claimed))} note={promo.form === 'goods' && `atau ${formatRupiahWithPrefix(money)}`} />
      <ProofList items={['Surat Promo yang sudah disetujui', `Rincian pemakaian ${claimed.length} SO`, 'Bukti barang diterima tiap SO, tanpa harga']} />
      <InfoNote title="Harga jualmu disembunyikan">Supplier hanya melihat nomor SO, nama customer, jumlah barang, dan yang diklaim.</InfoNote>
      {children}
    </FormDrawer>
  )
}
