import { Send } from 'lucide-react'
import { useState } from 'react'
import { downloadPaymentProof, resendPayment, type PurchaseOrder, type PurchasePayment } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { supplierPaymentUrl } from '../../lib/publicPaths'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import StatusPill from '../global/StatusPill'
import { CancelPayment } from './CancelPayment'
import { DeniedNote } from './DeniedNote'
import { PAYMENT_KIND_LABEL, proofStatusOf } from './paymentStatus'
import { PaymentDenied } from './PaymentDenied'
import { usePurchaseAction } from './usePurchaseAction'

function describe({ state, sent_at, is_auto_confirmed, received_at, received_by, auto_confirm_at, cancel_reason }: PurchasePayment, supplier: string) {
  if (state === 'cancelled') return `Dibatalkan: ${cancel_reason}`
  if (is_auto_confirmed) return `${supplier} tidak menjawab dalam 3 hari, jadi dianggap sudah diterima ${formatDateTime(received_at!)}.`
  if (state === 'received') return `Dipastikan ${received_by}, ${formatDateTime(received_at!)}`
  if (!sent_at) return 'Belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin link-nya.'
  const sent = `Terkirim ke WhatsApp ${supplier}, ${formatDateTime(sent_at)}.`
  return auto_confirm_at ? `${sent} Tanpa jawaban, dianggap diterima ${formatDateTime(auto_confirm_at)}.` : `${sent} Menunggu supplier mengecek ulang.`
}

/** Proof of one payment: the document, and whether the supplier saw the money */
export function PaymentProof({ order, payment }: { order: PurchaseOrder; payment: PurchasePayment }) {
  const [step, setStep] = useState<'denied' | 'cancel' | null>(null)
  const resend = usePurchaseAction(resendPayment)
  const { tone, label } = proofStatusOf(payment)
  const { state } = payment

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#20242d]">
          Bukti {PAYMENT_KIND_LABEL[payment.kind].toLowerCase()} {formatRupiahWithPrefix(payment.amount)}
        </h3>
        <StatusPill tone={tone}>{label}</StatusPill>
      </div>
      {state === 'denied' ? <DeniedNote payment={payment} /> : <p className="break-words text-[#6a7789]">{describe(payment, order.supplier_contact)}</p>}
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Bukti gagal dikirim. Silakan coba lagi.') : null} />
      {state === 'denied' && (
        <div className="flex">
          <PanelButton onClick={() => setStep('denied')}>Tindak Lanjuti</PanelButton>
        </div>
      )}
      <DownloadPdfButton label="Unduh Dokumen" onDownload={() => downloadPaymentProof(order, payment.id)} />
      {(state === 'waiting' || state === 'received') && (
        <div className="flex items-center gap-3">
          <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate({ id: order.id, paymentId: payment.id })}>
            {resend.isPending ? 'Mengirim...' : payment.sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
          </PanelButton>
          <CopyButton value={supplierPaymentUrl(payment.id)} label="link bukti bayar untuk supplier" />
        </div>
      )}
      {payment.is_auto_confirmed && state === 'received' && (
        <button type="button" onClick={() => setStep('cancel')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
          Batalkan Pembayaran
        </button>
      )}
      {step === 'denied' && <PaymentDenied order={order} payment={payment} onCancel={() => setStep('cancel')} onClose={() => setStep(null)} />}
      {step === 'cancel' && <CancelPayment order={order} payment={payment} onClose={() => setStep(null)} />}
    </section>
  )
}
