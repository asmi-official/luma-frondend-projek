import { Check } from 'lucide-react'
import { useState } from 'react'
import { acceptRepayment, rejectRepayment, type DebitNoteDetail, type Repayment } from '../../api/debitNote'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatShortMonthDate } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'
import DrawerPanel from '../global/DrawerPanel'
import EvidencePhoto from '../global/EvidencePhoto'
import FactList from '../global/FactList'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { CheckGoods } from './CheckGoods'
import { CheckTransfer } from './CheckTransfer'
import { claimFacts, METHOD_LABEL } from './debitNoteText'
import { OffsetSummary } from './OffsetSummary'
import { useNoteAction } from './useNoteAction'

type CheckRepaymentProps = { note: DebitNoteDetail; payment: Repayment; onClose: () => void }

/** Both parties agree up to the end: only this step changes the debt, the expenses or the stock */
export function CheckRepayment({ note, payment, onClose }: CheckRepaymentProps) {
  const { method } = payment
  const isGoods = method === 'goods'
  const unit = note.promo.free_product?.unit ?? ''
  const [amount, setAmount] = useState<number | null>(payment.amount)
  const [quantity, setQuantity] = useState(payment.quantity ?? 0)
  const [photo, setPhoto] = useState<Attachment | null>(null)
  const [isRejecting, setIsRejecting] = useState(false)
  const accept = useNoteAction(acceptRepayment, onClose)
  const reject = useNoteAction(rejectRepayment)

  const received = isGoods ? quantity * (note.unit_value ?? 0) : method === 'transfer' ? (amount ?? 0) : payment.amount
  const isPaid = received >= note.remaining
  const isReady = received > 0 && (!isGoods || Boolean(photo?.file))
  const label = isPaid ? 'Setuju, Lunas' : isGoods ? `Terima ${formatQuantity(quantity)} ${unit}` : `Terima ${formatRupiahWithPrefix(received)}`

  const submit = () =>
    accept.mutate({ id: note.id, paymentId: payment.id, ...(method === 'transfer' && { amount: amount ?? 0 }), ...(isGoods && { quantity, photo: photo?.file }) })

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={isGoods ? 'Cek Barang Pengganti' : 'Cek Bukti Klaim'}
        description={`${note.note_no}, ${note.supplier_name}`}
        footer={
          <>
            <button type="button" disabled={accept.isPending} onClick={() => setIsRejecting(true)} className="h-11 min-w-0 rounded-xl border border-[#f2c7ce] bg-white px-4 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
              Tidak Sesuai
            </button>
            <PanelButton icon={<Check size={18} />} disabled={!isReady || accept.isPending} onClick={submit}>
              {accept.isPending ? 'Menyimpan...' : label}
            </PanelButton>
          </>
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          <FactList
            facts={[
              ...claimFacts(note, note.usages.length),
              ['Diganti dengan', METHOD_LABEL[method]],
              [isGoods ? 'Dikirim' : 'Tanggal', `${formatShortMonthDate(payment.sent_on)}, ${payment.sent_by}`],
              ['Sisa klaim', formatRupiahWithPrefix(note.remaining)],
            ]}
          />
          {payment.proof_url && <EvidencePhoto url={payment.proof_url} title={isGoods ? 'Surat jalan supplier' : 'Bukti dari supplier'} />}
          {method === 'offset' && <OffsetSummary payment={payment} />}
          {method === 'transfer' && <CheckTransfer amount={amount} onChange={setAmount} remaining={note.remaining} />}
          {isGoods && <CheckGoods note={note} payment={payment} quantity={quantity} onQuantity={setQuantity} photo={photo} onPhoto={setPhoto} />}
          <FormErrorMessage message={accept.isError ? getApiErrorMessage(accept.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
        </div>
      </DrawerPanel>
      {isRejecting && (
        <ReasonForm
          title={isGoods ? 'Barangnya Tidak Sesuai?' : 'Buktinya Tidak Sesuai?'}
          subtitle={note.note_no}
          submitLabel="Kirim ke Supplier"
          placeholder={isGoods ? 'Contoh: barangnya belum datang' : 'Contoh: uangnya belum masuk'}
          hint="Supplier dikabari lewat WhatsApp dan mengirim lagi. Debit note tetap belum Lunas."
          onSend={async (reason) => {
            await reject.mutateAsync({ id: note.id, paymentId: payment.id, reason })
            onClose()
          }}
          onClose={() => setIsRejecting(false)}
        />
      )}
    </>
  )
}
