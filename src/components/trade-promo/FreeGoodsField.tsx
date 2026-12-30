import TextField from '@mui/material/TextField'
import { X } from 'lucide-react'
import type { FreeGoods } from '../../api/tradePromo'
import { dialogInputSx } from '../global/inputStyles'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import StatusPill, { type StatusPillTone } from '../global/StatusPill'
import { FreeGoodsSelect } from './FreeGoodsSelect'

const SOURCES: Record<'product' | 'material' | 'other', { label: string; tone: StatusPillTone }> = {
  product: { label: 'Dari Produk', tone: 'green' },
  material: { label: 'Dari Inventory', tone: 'green' },
  other: { label: 'Tanpa stok', tone: 'gray' },
}

type FreeGoodsFieldProps = {
  branchId: string
  value: FreeGoods | null
  /** For goods that are only typed: most are counted like the product that is bought */
  unitGuess: string
  onChange: (goods: FreeGoods | null) => void
}

/** The goods a customer gets for free: picked from Produk or Inventory, or only typed when no stock is kept of them */
export function FreeGoodsField({ branchId, value, unitGuess, onChange }: FreeGoodsFieldProps) {
  if (!value) return <FreeGoodsSelect branchId={branchId} unitGuess={unitGuess} onChange={onChange} />
  const source = value.id === null ? value.source : 'product'

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex min-h-11 items-center gap-2 rounded-xl border border-[#e2e4e9] py-1.5 pr-1.5 pl-3">
        <span className="min-w-0 flex-1 text-sm break-words text-[#20242d]">{value.name}</span>
        <StatusPill tone={SOURCES[source].tone}>{SOURCES[source].label}</StatusPill>
        <button type="button" onClick={() => onChange(null)} aria-label="Ganti barang gratis" className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f6f7fa]">
          <X size={16} />
        </button>
      </div>
      {source === 'other' && (
        <>
          <LabeledField label="Satuannya">
            <TextField
              value={value.unit}
              onChange={(event) => onChange({ id: null, source: 'other', name: value.name, unit: event.target.value })}
              placeholder="Contoh: botol"
              fullWidth
              sx={dialogInputSx}
              slotProps={{ htmlInput: { maxLength: 50, 'aria-label': 'Satuan barang gratis' } }}
            />
          </LabeledField>
          <InfoNote title="Tidak perlu masuk Inventory">Tetap tertulis di invoice, surat jalan, dan laporan ke supplier. Stoknya saja yang tidak dihitung.</InfoNote>
        </>
      )}
      {source === 'material' && <InfoNote title="Stoknya ikut bergerak">Berkurang saat Delivery Order terbit, dan bertambah lagi saat supplier mengganti dengan barang.</InfoNote>}
    </div>
  )
}
