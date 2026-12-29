import { useState } from 'react'
import type { PurchaseReceipt } from '../../api/purchaseOrder'
import { attachmentFromUrl } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import { formatDay } from '../toko/orderStatus'
import { describeGoods, goodsOf } from './purchaseOrderStatus'

type ArrivalCardProps = { title: string; receipt: PurchaseReceipt; items: { id: string; name: string; unit: string }[] }

/** One arrival of goods with the supplier's delivery note */
export function ArrivalCard({ title, receipt, items }: ArrivalCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <section className="flex flex-col items-start gap-2 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="flex w-full justify-between gap-3">
        <span className="font-semibold text-[#20242d]">{title}</span>
        <span className="min-w-0 text-right text-xs break-words text-[#6a7789]">
          {formatDay(receipt.created_at)}, {receipt.received_by}
        </span>
      </h3>
      <p className="break-words text-[#20242d]">{describeGoods(goodsOf(receipt, items))}</p>
      <button type="button" onClick={() => setIsOpen(true)} className="text-xs font-semibold text-[#4e5bd6] hover:underline">
        Lihat foto surat jalan
      </button>
      <AttachmentPreviewModal attachment={isOpen ? attachmentFromUrl(receipt.photo_url) : null} title={`Surat jalan ${title}`} onClose={() => setIsOpen(false)} />
    </section>
  )
}
