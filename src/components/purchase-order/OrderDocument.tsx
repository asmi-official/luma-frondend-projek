import { Send } from 'lucide-react'
import { downloadPurchaseOrder, resendPurchaseOrder, type PurchaseOrder } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { supplierOrderUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DocumentHolders from '../document/DocumentHolders'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { usePurchaseAction } from './usePurchaseAction'

function describeSupplier({ sent_at, supplier_contact, approved_at }: PurchaseOrder, hasOfficial: boolean) {
  if (hasOfficial) return `Terkirim ke WhatsApp ${supplier_contact}, ${formatDateTime(sent_at!)}`
  if (approved_at) return 'Sudah setuju, tetapi dokumen resminya belum terkirim. Tekan Kirim Ulang.'
  if (sent_at) return `Menunggu persetujuan. Terkirim ke WhatsApp ${supplier_contact}, ${formatDateTime(sent_at)}`
  return 'Belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin link-nya.'
}

/** The order both parties hold, official once the supplier agrees */
export function OrderDocument({ order }: { order: PurchaseOrder }) {
  const resend = usePurchaseAction(resendPurchaseOrder)
  const { approved_at, sent_at } = order
  // An earlier one was the proposal, not the official document
  const hasOfficial = Boolean(approved_at && sent_at && sent_at >= approved_at)

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">{approved_at ? 'Dokumen resmi' : 'Dokumen, belum resmi'}</h3>
      <DocumentHolders
        holders={[
          { name: order.company?.company_name ?? 'Pembeli', note: 'Tersimpan di Purchase Order', hasDocument: true },
          { name: order.supplier_name, note: describeSupplier(order, hasOfficial), hasDocument: hasOfficial },
        ]}
      />
      <DownloadPdfButton label="Unduh PDF" onDownload={() => downloadPurchaseOrder(order)} />
      <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'PO gagal dikirim. Silakan coba lagi.') : null} />
      <div className="flex items-center gap-3">
        <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate(order.id)}>
          {resend.isPending ? 'Mengirim...' : sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
        </PanelButton>
        <CopyButton value={supplierOrderUrl(order.id)} label="link PO untuk supplier" />
      </div>
    </section>
  )
}
