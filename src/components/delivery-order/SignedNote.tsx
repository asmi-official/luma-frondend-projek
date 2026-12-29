import { FileText } from 'lucide-react'
import { useState } from 'react'
import { attachmentFromUrl, isPdfAttachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'

/** The photo of the signed delivery note; press it to enlarge */
export function SignedNote({ url }: { url: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const attachment = { ...attachmentFromUrl(url)!, name: 'Surat jalan' }
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} aria-label="Perbesar foto surat jalan" className="overflow-hidden rounded-lg border border-[#ebedf1] bg-[#fafafb]">
        {isPdfAttachment(attachment) ? <FileText size={40} strokeWidth={1.5} className="mx-auto my-4 text-[#d1293d]" /> : <img src={url} alt="Surat jalan yang sudah ditandatangani" className="max-h-60 w-full object-contain" />}
      </button>
      <AttachmentPreviewModal attachment={isOpen ? attachment : null} title="Surat jalan" onClose={() => setIsOpen(false)} />
    </>
  )
}
