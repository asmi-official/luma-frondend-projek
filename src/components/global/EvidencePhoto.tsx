import { FileText } from 'lucide-react'
import { useState } from 'react'
import { attachmentFromUrl, isPdfAttachment } from '../../utils/attachment'
import AttachmentPreviewModal from './AttachmentPreviewModal'

/** A photo or PDF kept as evidence, e.g. "Bukti transfer"; press it to enlarge */
export default function EvidencePhoto({ url, title }: { url: string; title: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const attachment = { ...attachmentFromUrl(url)!, name: title }
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} aria-label={`Perbesar ${title.toLowerCase()}`} className="overflow-hidden rounded-lg border border-[#ebedf1] bg-[#fafafb]">
        {isPdfAttachment(attachment) ? <FileText size={40} strokeWidth={1.5} className="mx-auto my-4 text-[#d1293d]" /> : <img src={url} alt={title} className="max-h-60 w-full object-contain" />}
      </button>
      <AttachmentPreviewModal attachment={isOpen ? attachment : null} title={title} onClose={() => setIsOpen(false)} />
    </>
  )
}
