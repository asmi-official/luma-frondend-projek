import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { finishProduction, type Production } from '../../api/production'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatNumber } from '../../utils/currency'
import CountInput from '../global/CountInput'
import FactList from '../global/FactList'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import StockChanges from '../global/StockChanges'
import { useProductionAction } from './useProductionAction'

/** Only what came out good enters the stock. Fewer than planned needs a note, because the materials are gone */
export function FinishProduction({ production, onClose }: { production: Production; onClose: () => void }) {
  const { id, production_no, product_name, unit, quantity, product_stock } = production
  const [result, setResult] = useState(quantity)
  const [note, setNote] = useState('')
  const finish = useProductionAction(finishProduction, onClose)
  const needsNote = result < quantity

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    finish.mutate({ id, result_quantity: result, failure_note: needsNote ? note.trim() : '' })
  }

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Produksi Selesai"
      width={520}
      onSubmit={handleSubmit}
      submitLabel={finish.isPending ? 'Menyimpan...' : 'Simpan, Selesai'}
      isSaving={finish.isPending || (needsNote && !note.trim())}
    >
      <FormErrorMessage message={finish.isError ? getApiErrorMessage(finish.error) : null} />
      <p className="text-[13px] text-[#6a7789]">{production_no}</p>
      <div className="w-full">
        <FactList facts={[['Produk', product_name], ['Rencana', `${formatNumber(quantity)} ${unit}`]]} />
      </div>
      <LabeledField label="Hasil yang jadi" hint="Hanya yang bagus dan siap dijual. Setelah disimpan tidak bisa diubah.">
        <CountInput label="Hasil yang jadi" unit={unit} value={result} onChange={setResult} max={quantity} />
      </LabeledField>
      {needsNote && (
        <LabeledField label="Catatan yang gagal" hint="Wajib karena hasilnya kurang dari rencana.">
          <TextField
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Contoh: 4 botol pecah saat pengisian"
            multiline
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Catatan yang gagal' } }}
          />
        </LabeledField>
      )}
      <StockChanges title="Stok produk bertambah" changes={[{ name: product_name, from: product_stock, to: product_stock + result }]} />
    </FormDrawer>
  )
}
