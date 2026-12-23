import Dialog from '@mui/material/Dialog'
import type { ReactNode } from 'react'

type ModalShellProps = {
  open: boolean
  /** Called on backdrop click / Escape; leave it out when the modal must be closed from its own buttons */
  onClose?: () => void
  /** Width in px on wide screens; phones get the full width minus a 16px gutter */
  width?: number
  children: ReactNode
}

/** Centered white card over a dimmed, slightly blurred page: the base for Luma's popup modals */
export default function ModalShell({ open, onClose, width = 420, children }: ModalShellProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      slotProps={{
        paper: {
          sx: { borderRadius: '24px', width: `${width}px`, maxWidth: 'calc(100% - 32px)', m: '16px', boxShadow: 'none' },
        },
        backdrop: { sx: { bgcolor: '#20242d73', backdropFilter: 'blur(2px)' } },
      }}
    >
      {children}
    </Dialog>
  )
}
