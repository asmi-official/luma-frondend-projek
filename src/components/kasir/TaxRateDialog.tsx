import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { useUpdateCabang, type Cabang } from '../../api/cabang'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatTaxRateInput, parseTaxRate, TAX_RATE_ERROR } from '../../pages/cabang/types'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'

const FORM_ID = 'tax-rate'

/** The branch's sales tax, for the Owner. The same field is in the Cabang form. */
export function TaxRateDialog({ branch, onClose }: { branch: Cabang; onClose: () => void }) {
  const [text, setText] = useState(formatTaxRateInput(branch.tax_rate))
  const update = useUpdateCabang()
  const taxRate = parseTaxRate(text)
  const isInvalid = Number.isNaN(taxRate)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!isInvalid) update.mutate({ id: branch.id, tax_rate: taxRate }, { onSuccess: onClose })
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={420}
      title="Atur Pajak"
      subtitle={`Berlaku untuk penjualan berikutnya di ${branch.company_name}.`}
      footer={
        <DialogActions formId={FORM_ID} submitLabel="Simpan" pendingLabel="Menyimpan..." isPending={update.isPending} isDisabled={isInvalid} onCancel={onClose} />
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={update.isError ? getApiErrorMessage(update.error, 'Pajak gagal disimpan. Silakan coba lagi.') : null} />
        <FieldLabel hint="Isi 0 atau kosongkan kalau tidak memungut pajak.">Pajak Penjualan</FieldLabel>
        <TextField
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="0"
          autoFocus
          fullWidth
          autoComplete="off"
          error={isInvalid}
          helperText={isInvalid ? TAX_RATE_ERROR : undefined}
          sx={dialogInputSx}
          slotProps={{
            htmlInput: { inputMode: 'decimal', maxLength: 6, 'aria-label': 'Pajak penjualan dalam persen' },
            input: { endAdornment: <InputAdornment position="end">%</InputAdornment> },
          }}
        />
      </form>
    </DialogPanel>
  )
}
