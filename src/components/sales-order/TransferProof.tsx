import { Eye, FileText } from 'lucide-react'
import { useState } from 'react'
import { attachmentFromUrl, isPdfAttachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import { formatDay } from '../toko/orderStatus'

type TransferProofProps = { url: string; sentAt: string; total: string }

/** Luma cannot see the bank account, so the supplier compares the proof with it */
export function TransferProof({ url, sentAt, total }: TransferProofProps) {
  const [isOpen, setIsOpen] = useState(false)
  const attachment = { ...attachmentFromUrl(url)!, name: 'Bukti transfer' }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#c9cdf2] bg-[#f6f7fe] p-4">
      <div className="leading-[1.5]">
        <h3 className="text-sm font-semibold text-[#20242d]">Bukti transfer, {formatDay(sentAt)}</h3>
        <p className="text-[13px] text-[#4d5057]">
          Cek dulu di rekening Anda, apakah <b>{formatRupiahWithPrefix(Number(total))}</b> sudah masuk. Setelah Bukti Sesuai ditekan, pesanan jadi Lunas.
        </p>
      </div>
      <button type="button" onClick={() => setIsOpen(true)} className="flex flex-col items-center gap-2 overflow-hidden rounded-lg border border-[#ebedf1] bg-white p-2 text-[13px] font-semibold text-[#4e5bd6]">
        {isPdfAttachment(attachment) ? <FileText size={40} strokeWidth={1.5} className="my-4 text-[#d1293d]" /> : <img src={url} alt="Bukti transfer" className="max-h-60 w-full object-contain" />}
        <span className="flex items-center gap-1.5">
          <Eye size={16} />
          Perbesar
        </span>
      </button>
      <AttachmentPreviewModal attachment={isOpen ? attachment : null} title="Bukti transfer" onClose={() => setIsOpen(false)} />
    </section>
  )
}
