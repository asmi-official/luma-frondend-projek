import { useState, type FormEvent } from 'react'
import type { Cabang } from '../../api/cabang'
import { useOpenShift } from '../../api/cashierShift'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import RupiahInput from '../global/RupiahInput'

const FORM_ID = 'open-shift'

/** "Buka Kasir": the change money already in the drawer */
export default function OpenShiftDialog({ branch, onClose }: { branch: Cabang; onClose: () => void }) {
  const [openingCash, setOpeningCash] = useState<number | null>(null)
  const open = useOpenShift()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (openingCash !== null) open.mutate({ company_id: branch.id, opening_cash: openingCash }, { onSuccess: onClose })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={420}
      title="Buka Kasir"
      subtitle={branch.company_name}
      footer={
        <DialogActions formId={FORM_ID} submitLabel="Buka Kasir" pendingLabel="Membuka..." isPending={open.isPending} isDisabled={openingCash === null} onCancel={onClose} />
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={open.isError ? getApiErrorMessage(open.error, 'Kasir gagal dibuka. Silakan coba lagi.') : null} />
        <FieldLabel required hint="Uang kembalian yang sudah ada di laci. Isi 0 kalau lacinya kosong.">
          Modal di Laci
        </FieldLabel>
        <RupiahInput label="Modal di laci" value={openingCash} onChange={setOpeningCash} placeholder="Contoh: 200.000" autoFocus />
      </form>
    </DialogPanel>
  )
}
