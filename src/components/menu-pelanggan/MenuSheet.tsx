import Drawer from '@mui/material/Drawer'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

type MenuSheetProps = {
  open: boolean
  onClose: () => void
  title: string
  footer: ReactNode
  children: ReactNode
}

/** Panel that slides up from the bottom, within reach of a thumb; centered on wide screens */
export default function MenuSheet({ open, onClose, title, footer, children }: MenuSheetProps) {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          'aria-label': title,
          sx: { width: '100%', maxWidth: '520px', maxHeight: '90dvh', mx: 'auto', borderTopLeftRadius: '20px', borderTopRightRadius: '20px' },
        },
        backdrop: { sx: { bgcolor: '#20242d73' } },
      }}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <h2 className="min-w-0 truncate text-base font-semibold text-[#20242d]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f7f8fc] text-[#6a7789] hover:bg-[#eceef0]"
        >
          <X size={18} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 sm:px-6">{children}</div>
      <div className="shrink-0 border-t border-[#ebedf1] px-4 py-3 sm:px-6">{footer}</div>
    </Drawer>
  )
}
