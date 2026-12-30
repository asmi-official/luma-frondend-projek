import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useSaveSupplier, type Supplier, type SupplierPayload } from '../../../api/supplier'
import { applyFieldErrors } from '../../../lib/apiError'
import FieldLabel from '../../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../../global/FormDrawer'
import { dialogInputSx, uppercaseInputSx } from '../../global/inputStyles'
import { EMPTY_SUPPLIER, isSupplierField, savedSupplierValues, validateSupplierField, type SupplierTextField } from './supplierForm'

// The input of a multiline field already has the padding; its box would add it twice
const fieldSx = { ...dialogInputSx, '& .MuiInputBase-multiline': { padding: 0 } }

type FieldConfig = {
  name: SupplierTextField
  label: string
  placeholder: string
  optional?: boolean
  multiline?: boolean
  uppercase?: boolean
  inputMode?: 'tel' | 'email' | 'numeric'
  maxLength: number
}

const CONTACT_FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Nama Supplier', placeholder: 'Contoh: CV Sumber Wangi', maxLength: 150 },
  { name: 'contact_name', label: 'Nama Penanggung Jawab', placeholder: 'Orang yang dihubungi untuk PO', maxLength: 150 },
  { name: 'phone', label: 'Nomor WhatsApp', placeholder: 'Contoh: 081234567890', inputMode: 'tel', maxLength: 20 },
  { name: 'email', label: 'Email (opsional)', optional: true, placeholder: 'Contoh: sumberwangi@gmail.com', inputMode: 'email', maxLength: 255 },
  { name: 'address', label: 'Alamat', placeholder: 'Alamat toko atau gudang supplier', multiline: true, maxLength: 500 },
]

const BANK_FIELDS: FieldConfig[] = [
  { name: 'bank_name', label: 'Nama Bank', placeholder: 'Contoh: BCA', uppercase: true, maxLength: 100 },
  { name: 'bank_account_no', label: 'Nomor Rekening', placeholder: 'Contoh: 1234567890', inputMode: 'numeric', maxLength: 40 },
  { name: 'bank_account_name', label: 'Atas Nama', placeholder: 'Sesuai nama di rekening', maxLength: 150 },
]

/** supplier null = a new one */
export type SupplierFormTarget = { supplier: Supplier | null }

type SupplierFormDrawerProps = {
  target: SupplierFormTarget | null
  branchId: string
  onClose: () => void
  onSaved: (supplier: Supplier) => void
}

export default function SupplierFormDrawer({ target, branchId, onClose, onSaved }: SupplierFormDrawerProps) {
  const supplier = target?.supplier ?? null
  const { control, handleSubmit, reset, setError } = useForm<SupplierPayload>({ defaultValues: EMPTY_SUPPLIER })
  const saveMutation = useSaveSupplier()
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!target) return
    reset(target.supplier ? savedSupplierValues(target.supplier) : EMPTY_SUPPLIER)
    setFormError(null)
  }, [target, reset])

  const submit = (values: SupplierPayload) => {
    setFormError(null)
    saveMutation.mutate(supplier ? { ...values, id: supplier.id } : { ...values, company_id: branchId }, {
      onSuccess: ({ data }) => onSaved(data),
      onError: (error) =>
        setFormError(
          applyFieldErrors(error, (field, message) => {
            if (!isSupplierField(field)) return false
            setError(field, { type: 'server', message })
            return true
          }),
        ),
    })
  }

  const renderField = ({ name, label, placeholder, optional, multiline, uppercase, inputMode, maxLength }: FieldConfig) => (
    <Controller
      key={name}
      control={control}
      name={name}
      rules={{ validate: (value) => validateSupplierField(name, value as string) }}
      render={({ field, fieldState }) => (
        <div className="flex w-full min-w-0 flex-col gap-1.5">
          <FieldLabel required={!optional}>{label}</FieldLabel>
          <TextField
            {...field}
            fullWidth
            multiline={multiline}
            minRows={multiline ? 2 : undefined}
            placeholder={placeholder}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={uppercase ? { ...fieldSx, ...uppercaseInputSx } : fieldSx}
            slotProps={{ htmlInput: { 'aria-label': label, inputMode, maxLength } }}
          />
        </div>
      )}
    />
  )

  return (
    <FormDrawer
      open={target !== null}
      onClose={onClose}
      title={supplier ? 'Ubah Supplier' : 'Tambah Supplier'}
      width={520}
      onSubmit={handleSubmit(submit)}
      submitLabel={saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
      isSaving={saveMutation.isPending}
    >
      <FormErrorMessage message={formError} />
      {CONTACT_FIELDS.map(renderField)}
      <div className="flex w-full flex-col gap-1 border-t border-[#ebedf1] pt-5">
        <h2 className="text-sm leading-[1.4] font-semibold text-[#20242d]">Rekening Bank</h2>
        <p className="text-xs leading-[1.4] text-[#8f99a7]">Tujuan pembayaran PO ke supplier ini.</p>
      </div>
      {BANK_FIELDS.map(renderField)}
      <div className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] px-4 py-3">
        <div className="flex flex-1 flex-col gap-1">
          <p className="text-sm leading-[1.4] font-medium text-[#20242d]">Supplier Aktif</p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">Matikan kalau sudah tidak dipakai. Datanya tetap tersimpan.</p>
        </div>
        <Controller
          control={control}
          name="active"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onChange={(event) => field.onChange(event.target.checked)}
              slotProps={{ input: { 'aria-label': 'Supplier Aktif' } }}
            />
          )}
        />
      </div>
    </FormDrawer>
  )
}
