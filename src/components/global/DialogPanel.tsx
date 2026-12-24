import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import ModalShell from './ModalShell'

type DialogPanelProps = {
  open: boolean
  onClose: () => void
  /** Only the buttons close it, not a tap outside or Escape */
  isStatic?: boolean
  title: ReactNode
  subtitle?: ReactNode
  /** Icon or badge left of the title */
  leading?: ReactNode
  /** Width in px on wide screens */
  width?: number
  /** Footer content; defaults to a "Tutup" button. Pass null for no footer. */
  footer?: ReactNode | null
  /** Shown between the header and the scrolling body, e.g. a search row */
  toolbar?: ReactNode
  children: ReactNode
}

/**
 * Popup with a title row and close button, a scrolling body and a grey footer —
 * the layout shared by detail / list popups (Lihat Semua, Analisis, Inventory, ...).
 */
export default function DialogPanel({
  open,
  onClose,
  isStatic = false,
  title,
  subtitle,
  leading,
  width = 580,
  footer,
  toolbar,
  children,
}: DialogPanelProps) {
  return (
    <ModalShell open={open} onClose={isStatic ? undefined : onClose} width={width}>
      <div className="flex max-h-[calc(100vh-32px)] min-h-0 flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#f0f1f5] px-4 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5">
          <div className="flex min-w-0 items-start gap-3">
            {leading}
            <div className="flex min-w-0 flex-col">
              <h2 className="flex flex-wrap items-center gap-2 text-lg leading-[27px] font-semibold text-[#20242d]">{title}</h2>
              {subtitle && <p className="pt-0.5 text-[13px] leading-[19.5px] text-[#8f99a7]">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f7f8fc] text-[#6a7789] hover:bg-[#eceef0]"
          >
            <X size={16} />
          </button>
        </div>

        {toolbar && <div className="shrink-0 px-4 sm:px-6 py-3">{toolbar}</div>}

        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>

        {footer !== null && (
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#f0f1f5] bg-[#fafbfc] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
            {footer ?? (
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
              >
                Tutup
              </button>
            )}
          </div>
        )}
      </div>
    </ModalShell>
  )
}
