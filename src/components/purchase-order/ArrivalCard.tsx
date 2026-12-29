import { useState } from 'react'
import type { PurchaseReceipt } from '../../api/purchaseOrder'
import { attachmentFromUrl } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import { formatDay } from '../toko/orderStatus'
import { describeGoods, goodsOf } from './purchaseOrderStatus'

type ArrivalCardProps = { title: string; receipt: PurchaseReceipt; items: { id: string; name: string; unit: string }[] }

/** One arrival of goods with the supplier's delivery note, and what was not as ordered */
export function ArrivalCard({ title, receipt, items }: ArrivalCardProps) {
  const accepted = goodsOf(receipt, items)
  const bonus = goodsOf(receipt, items, 'bonus_quantity')
  const excess = goodsOf(receipt, items, 'excess_quantity')
  const notes = [
    ...goodsOf(receipt, items, 'rejected_quantity').map((goods) => `Ditolak: ${describeGoods([goods])}, ${goods.reason}`),
    ...(bonus.length > 0 ? [`Bonus gratis: ${describeGoods(bonus)}`] : []),
    ...(excess.length > 0 ? [`Kelebihan dikembalikan: ${describeGoods(excess)}`] : []),
  ]
  return (
    <section className="flex flex-col items-start gap-2 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="flex w-full justify-between gap-3">
        <span className="font-semibold text-[#20242d]">{title}</span>
        <span className="min-w-0 text-right text-xs break-words text-[#6a7789]">
          {formatDay(receipt.created_at)}, {receipt.received_by}
        </span>
      </h3>
      <p className="break-words text-[#20242d]">{accepted.length > 0 ? describeGoods(accepted) : 'Tidak ada yang diterima'}</p>
      {notes.length > 0 && (
        <ul className="w-full rounded-lg bg-[#fafafb] px-3 py-2 text-xs leading-[1.6] break-words text-[#5d6979]">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <div className="flex w-full flex-wrap justify-between gap-3">
        <PhotoLink url={receipt.photo_url} label="Lihat foto surat jalan" title={`Surat jalan ${title}`} />
        {receipt.reject_photo_url && <PhotoLink url={receipt.reject_photo_url} label="Lihat foto barang ditolak" title={`Barang ditolak ${title}`} />}
      </div>
    </section>
  )
}

function PhotoLink({ url, label, title }: { url: string; label: string; title: string }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="text-xs font-semibold text-[#4e5bd6] hover:underline">
        {label}
      </button>
      <AttachmentPreviewModal attachment={isOpen ? attachmentFromUrl(url) : null} title={title} onClose={() => setIsOpen(false)} />
    </>
  )
}
