import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { useUnits } from '../../api/unit'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import type { PriceLine } from './agreementForm'

const FORM_ID = 'new-price-line'

type NewPriceLineProps = { isTaken: (name: string) => boolean; onClose: () => void; onAdd: (line: PriceLine) => void }

/** Something the branch never bought. Its unit is the one its stock will be counted in */
export function NewPriceLine({ isTaken, onClose, onAdd }: NewPriceLineProps) {
  const { units } = useUnits()
  const [name, setName] = useState('')
  const [unitId, setUnitId] = useState('')
  const problem = isTaken(name) ? 'Barang ini sudah ada di daftar' : undefined

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // The form of the agreement is around this one
    event.stopPropagation()
    const unit = units.find(({ id }) => id === unitId)
    if (unit && name.trim() && !problem) onAdd({ name: name.trim(), unit: unit.value_param, unit_id: unit.id, pack: null, price: null })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={420}
      title="Barang Baru"
      subtitle="Untuk barang yang belum pernah dibeli"
      footer={<DialogActions formId={FORM_ID} submitLabel="Tambah" pendingLabel="Menyimpan..." isPending={false} isDisabled={!name.trim() || !unitId || Boolean(problem)} onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={submit} className="flex flex-col gap-4 p-4 sm:px-7 sm:py-5">
        <LabeledField label="Nama barang" error={problem}>
          <TextField value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Tutup botol 30 ml" autoFocus fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 255, 'aria-label': 'Nama barang' } }} />
        </LabeledField>
        <LabeledField label="Satuan">
          <TextField select value={units.length > 0 ? unitId : ''} onChange={(event) => setUnitId(event.target.value)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { 'aria-label': 'Satuan' } }}>
            {units.map(({ id, value_param }) => (
              <MenuItem key={id} value={id} sx={{ fontSize: '14px' }}>{value_param}</MenuItem>
            ))}
          </TextField>
        </LabeledField>
      </form>
    </DialogPanel>
  )
}
