import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import { X } from 'lucide-react'
import type { FormEventHandler, ReactNode } from 'react'

type FormDrawerProps = {
  open: boolean
  onClose: () => void
  title: string
  /** Width in px on wide screens; phones get the full width */
  width: number
  onSubmit: FormEventHandler<HTMLFormElement>
  submitLabel: string
  isSaving: boolean
  /** Takes the place of Batal, for a second way to save */
  secondary?: { label: string; onClick: () => void }
  children: ReactNode
}

/** Right-side panel that is one form: title row, scrolling fields, and Batal / save buttons */
export default function FormDrawer({ open, onClose, title, width, onSubmit, submitLabel, isSaving, secondary, children }: FormDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: `${width}px`, maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <form onSubmit={onSubmit} className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <p className="min-w-0 flex-1 text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title.toLowerCase()}`}
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        {/* Not flex-1: with few fields the buttons sit right under them, with many they stay at the bottom */}
        <div className="flex min-h-0 w-full flex-col items-start gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">{children}</div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-auto [&>*]:whitespace-nowrap sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={secondary?.onClick ?? onClose}
            disabled={secondary && isSaving}
            sx={{
              height: '36px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              bgcolor: '#fdfeff',
              fontWeight: 600,
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            {secondary?.label ?? 'Batal'}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSaving}
            sx={{
              height: '36px',
              px: '16px',
              bgcolor: '#4e5bd6',
              color: '#fdfeff',
              textTransform: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
            }}
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </Drawer>
  )
}

/** A failed save that does not belong to one field, shown above the fields */
export function FormErrorMessage({ message }: { message: string | null }) {
  if (!message) return null
  return <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{message}</p>
}
