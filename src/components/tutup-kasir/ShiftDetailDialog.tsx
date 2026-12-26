import type { CashierShiftReport } from '../../api/cashierShift'
import DialogPanel from '../global/DialogPanel'
import ShiftReport from './ShiftReport'

type ShiftDetailDialogProps = {
  shift: CashierShiftReport
  onClose: () => void
  /** Closes a kasir its cashier forgot to close */
  onCloseShift: () => void
}

export default function ShiftDetailDialog({ shift, onClose, onCloseShift }: ShiftDetailDialogProps) {
  return (
    <DialogPanel
      open
      onClose={onClose}
      width={460}
      title="Laporan Kasir"
      footer={
        shift.closed_at ? undefined : (
          <button
            type="button"
            onClick={onCloseShift}
            className="h-9 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
          >
            Tutup Kasir Ini
          </button>
        )
      }
    >
      <ShiftReport shift={shift} />
    </DialogPanel>
  )
}
