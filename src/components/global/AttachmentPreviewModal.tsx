import Dialog from '@mui/material/Dialog'
import { Download, ExternalLink, X } from 'lucide-react'

export type PreviewableAttachment = {
  name: string
  /** image/* is shown as a picture, application/pdf in the browser's PDF viewer */
  mimeType: string
  url: string
}

type AttachmentPreviewModalProps = {
  attachment: PreviewableAttachment | null
  title?: string
  onClose: () => void
}

/** Shows an attached photo or PDF without leaving the page */
export default function AttachmentPreviewModal({ attachment, title = 'Lihat File', onClose }: AttachmentPreviewModalProps) {
  const isPdf = attachment?.mimeType === 'application/pdf'

  return (
    <Dialog
      open={attachment !== null}
      onClose={onClose}
      maxWidth={false}
      slotProps={{
        paper: {
          sx: { borderRadius: '16px', width: '900px', maxWidth: 'calc(100vw - 32px)', height: 'calc(100vh - 64px)' },
        },
      }}
    >
      {attachment && (
        <div className="flex h-full w-full flex-col bg-white">
          <div className="flex w-full shrink-0 items-center gap-3 border-b border-[#e7e9ed] px-5 py-4">
            <div className="flex min-w-0 flex-1 flex-col leading-[1.4]">
              <p className="text-base font-semibold text-[#20242d]">{title}</p>
              <p className="truncate text-xs text-[#6a7789]" title={attachment.name}>
                {attachment.name}
              </p>
            </div>
            <a
              href={attachment.url}
              target="_blank"
              rel="noreferrer"
              className="flex h-9 items-center gap-1 rounded-lg border border-[#4e5bd6] px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
            >
              <ExternalLink size={16} />
              Buka
            </a>
            <a
              href={attachment.url}
              download={attachment.name}
              className="flex h-9 items-center gap-1 rounded-lg bg-[#4e5bd6] px-3 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
            >
              <Download size={16} />
              Unduh
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex size-8 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f0f1f5]"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex min-h-0 w-full flex-1 items-center justify-center bg-[#f4f5f7] p-4">
            {isPdf ? (
              <iframe src={attachment.url} title={attachment.name} className="size-full rounded-lg border-0 bg-white" />
            ) : (
              <img src={attachment.url} alt={attachment.name} className="max-h-full max-w-full rounded-lg object-contain" />
            )}
          </div>
        </div>
      )}
    </Dialog>
  )
}
