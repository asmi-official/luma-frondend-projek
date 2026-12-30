import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Plus, Trash2 } from 'lucide-react'
import { describePack, PACK_UNITS } from '../../utils/pack'
import AmountInput from './AmountInput'
import CountInput from './CountInput'
import { dialogInputSx } from './inputStyles'
import LabeledField from './LabeledField'

/** A size of 0 is not filled in yet */
export type PackDraft = { unit: string; size: number }

export const NEW_PACK: PackDraft = { unit: PACK_UNITS[0], size: 0 }

/** Why this big unit cannot be used yet, or null */
export function packProblem({ unit, size }: PackDraft, smallUnit: string) {
  if (unit.toLowerCase() === smallUnit.trim().toLowerCase()) return `Pilih nama lain, karena satuannya sudah ${smallUnit}`
  return size > 1 ? null : `Isi 1 ${unit} wajib diisi, lebih dari 1`
}

type PackFieldsProps = {
  /** The unit the stock is counted in */
  smallUnit: string
  value: PackDraft
  onChange: (value: PackDraft) => void
  onRemove: () => void
  error?: string
  /** Contents like 2,5 liter */
  hasDecimals?: boolean
}

/** The big unit something is bought or sold in, and how much is in one */
export function PackFields({ smallUnit, value, onChange, onRemove, error, hasDecimals = false }: PackFieldsProps) {
  const unit = smallUnit || 'satuan'
  const names = PACK_UNITS.includes(value.unit) ? PACK_UNITS : [value.unit, ...PACK_UNITS]
  const SizeInput = hasDecimals ? AmountInput : CountInput
  const summary = value.size > 1 ? describePack({ unit, pack_unit: value.unit, pack_size: value.size }) : null
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-[#20242d]">Satuan besar</p>
        <button type="button" onClick={onRemove} aria-label="Hapus satuan besar" className="-m-2 flex size-9 items-center justify-center text-[#d1293d]">
          <Trash2 size={16} />
        </button>
      </div>
      <div className="flex gap-3">
        <LabeledField label="Nama">
          <TextField select value={value.unit} onChange={({ target }) => onChange({ ...value, unit: target.value })} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { 'aria-label': 'Nama satuan besar' } }}>
            {names.map((name) => (
              <MenuItem key={name} value={name} sx={{ fontSize: '14px' }}>
                {name}
              </MenuItem>
            ))}
          </TextField>
        </LabeledField>
        <LabeledField label="Isinya">
          <SizeInput label="Isi satuan besar" unit={unit} value={value.size} onChange={(size) => onChange({ ...value, size })} hasError={Boolean(error)} />
        </LabeledField>
      </div>
      {error && <p role="alert" className="text-xs text-[#d32f2f]">{error}</p>}
      <p className="text-xs leading-[1.4] text-[#6a7789]">
        {summary && `${summary}. `}Stok tetap dihitung per {unit}.
      </p>
    </div>
  )
}

/** Most things have no big unit, so it stays behind a button */
export function AddPackButton({ hint, onClick }: { hint?: string; onClick: () => void }) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <button type="button" onClick={onClick} className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]">
        <Plus size={16} />
        Satuan Besar
      </button>
      {hint && <p className="text-xs leading-[1.4] text-[#6a7789]">{hint}</p>}
    </div>
  )
}
