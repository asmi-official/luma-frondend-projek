import { useMutation } from '@tanstack/react-query'
import { Download, Send } from 'lucide-react'
import type { ReactNode } from 'react'
import { downloadPurchaseOrder, resendPurchaseOrder, type PurchaseOrder } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { usePurchaseAction } from './usePurchaseAction'

/** The PDF of the order: to keep, or to the supplier's WhatsApp once more while nothing arrived yet. Other buttons can stand beside it */
export function OrderDocument({ order, children }: { order: PurchaseOrder; children?: ReactNode }) {
  const download = useMutation({ mutationFn: downloadPurchaseOrder })
  const resend = usePurchaseAction(resendPurchaseOrder)
  const error = download.error ?? resend.error

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2.5">
        <PanelButton isOutlined icon={<Download size={18} />} disabled={download.isPending} onClick={() => download.mutate(order)}>
          Unduh PDF
        </PanelButton>
        {order.status === 'ordered' && (
          <PanelButton isOutlined icon={<Send size={18} />} disabled={resend.isPending} onClick={() => resend.mutate(order.id)}>
            {resend.isPending ? 'Mengirim...' : order.sent_at ? 'Kirim Ulang' : 'Kirim ke WA'}
          </PanelButton>
        )}
        {children}
      </div>
      <FormErrorMessage message={error ? getApiErrorMessage(error) : null} />
      {resend.isSuccess && <p className="text-xs text-[#149042]">PDF terkirim ke WhatsApp {order.supplier_contact}.</p>}
    </div>
  )
}
