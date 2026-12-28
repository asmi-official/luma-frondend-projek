import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import { X } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'

type FormDialogProps = {
  open: boolean
  title: string
  description?: string
  confirmText: string
  isLoading?: boolean
  /** the form cannot be sent yet, e.g. what it needs is still loading */
  isDisabled?: boolean
  /** shown above the buttons, e.g. the message of a failed save */
  error?: string | null
  onSubmit: () => void
  onClose: () => void
  children: ReactNode
}

/** Small centered form (a name, a folder to move to...) with Batal / confirm buttons */
export default function FormDialog({ open, title, description, confirmText, isLoading = false, isDisabled = false, error, onSubmit, onClose, children }: FormDialogProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!isLoading && !isDisabled) onSubmit()
  }

  return (
    <Dialog
      open={open}
      onClose={isLoading ? undefined : onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '440px', maxWidth: 'calc(100vw - 32px)', borderRadius: '16px', m: 2 } },
      }}
    >
      <form onSubmit={submit} className="flex w-full flex-col gap-5 p-4 sm:p-6">
        <div className="flex w-full items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
            {description && <p className="text-xs leading-[1.5] text-[#8f99a7]">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label={`Tutup ${title.toLowerCase()}`}
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        {children}

        {error && <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{error}</p>}

        <div className="flex w-full items-center justify-end gap-3 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={isLoading}
            sx={{
              height: '36px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              fontWeight: 600,
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading || isDisabled}
            sx={{
              height: '36px',
              px: '16px',
              bgcolor: '#4e5bd6',
              textTransform: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
            }}
          >
            {isLoading ? 'Menyimpan...' : confirmText}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
