import Drawer from '@mui/material/Drawer'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

type DrawerPanelProps = {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  /** Icon left of the title */
  leading?: ReactNode
  /** Extra content under the description, e.g. tags */
  headerExtra?: ReactNode
  /** Width in px from the sm breakpoint; phones get the full width */
  width?: number
  footer?: ReactNode
  children: ReactNode
}

/** Right-side panel with a title row, a scrolling body and an optional footer — for forms and details */
export default function DrawerPanel({
  open,
  onClose,
  title,
  description,
  leading,
  headerExtra,
  width = 560,
  footer,
  children,
}: DrawerPanelProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: { sx: { width: { xs: '100%', sm: `${width}px` }, boxShadow: '-8px 0 24px #0000001a' } },
        backdrop: { sx: { bgcolor: '#20242d73' } },
      }}
    >
      <div className="flex h-full flex-col bg-white">
        <div className="flex shrink-0 items-start gap-3 border-b border-[#ebedf1] px-4 sm:px-6 pt-6 pb-5">
          {leading}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="text-base leading-[1.4] font-semibold text-[#20242d]">{title}</h2>
            {description && <p className="text-xs leading-[1.4] text-[#6a7789]">{description}</p>}
            {headerExtra}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#ebedf1] bg-white text-[#6a7789] hover:bg-[#f7f8fc]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Not flex-1: with little content the buttons sit right under it, with a lot they stay at the bottom */}
        <div className="min-h-0 overflow-y-auto">{children}</div>

        {footer && <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#ebedf1] px-4 empty:hidden sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">{footer}</div>}
      </div>
    </Drawer>
  )
}
