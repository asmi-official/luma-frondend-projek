import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { useCloseShift, type CashierShift } from '../../api/cashierShift'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import RupiahInput from '../global/RupiahInput'
import { formatShiftTime } from './format'
import ShiftReport from './ShiftReport'

const FORM_ID = 'close-shift'
const NOTE_MAX_LENGTH = 255

/** "Tutup Kasir": count the drawer first, then see how it compares */
export default function CloseShiftDialog({ shift, onClose }: { shift: CashierShift; onClose: () => void }) {
  const [closingCash, setClosingCash] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const close = useCloseShift()

  if (close.data) {
    return (
      <DialogPanel open onClose={onClose} width={460} title="Kasir Ditutup" subtitle="Laporannya tersimpan di Riwayat Transaksi, bagian Tutup Kasir.">
        <ShiftReport shift={close.data} />
      </DialogPanel>
    )
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (closingCash !== null) close.mutate({ id: shift.id, closing_cash: closingCash, note: note.trim() || null })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={460}
      title="Tutup Kasir"
      subtitle={`${shift.cashier?.full_name ?? 'Kasir'}, dibuka ${formatShiftTime(shift.opened_at)}`}
      footer={
        <DialogActions formId={FORM_ID} submitLabel="Tutup Kasir" pendingLabel="Menutup..." isPending={close.isPending} isDisabled={closingCash === null} onCancel={onClose} />
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-5 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={close.isError ? getApiErrorMessage(close.error, 'Kasir gagal ditutup. Silakan coba lagi.') : null} />
        <div className="flex flex-col gap-2">
          <FieldLabel required hint="Hitung semua uang tunai di laci, termasuk modal awal. Selisihnya muncul setelah ditutup.">
            Uang di Laci
          </FieldLabel>
          <RupiahInput label="Uang di laci" value={closingCash} onChange={setClosingCash} placeholder="Contoh: 850.000" autoFocus />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel hint="Boleh kosong. Contoh: ambil Rp 20.000 untuk beli es batu.">Catatan</FieldLabel>
          <TextField
            value={note}
            onChange={(event) => setNote(event.target.value)}
            multiline
            minRows={2}
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength: NOTE_MAX_LENGTH, 'aria-label': 'Catatan' } }}
          />
        </div>
      </form>
    </DialogPanel>
  )
}
