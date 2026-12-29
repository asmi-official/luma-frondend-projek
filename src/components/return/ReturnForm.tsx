import TextField from '@mui/material/TextField'
import { useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { createReturnOrder, type ReturnableDelivery, type ReturnOrder, type ReturnResolution } from '../../api/returnOrder'
import { applyFieldErrors } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { QuantityField } from '../delivery-order/QuantityField'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import SegmentedChoice from '../global/SegmentedChoice'
import { useReturnAction } from './useReturnAction'

type ReturnFormValues = {
  items: Record<string, number>
  photo: Attachment | null
  reason: string
  approved_by: string
  resolution: ReturnResolution | null
}

const RESOLUTIONS: { value: ReturnResolution; label: string }[] = [
  { value: 'replacement', label: 'Barang Pengganti' },
  { value: 'refund', label: 'Uang Kembali' },
]

const RESOLUTION_HINTS: Record<ReturnResolution, string> = {
  replacement: 'Dikirim dengan DO baru tanpa tagihan.',
  refund: 'Uangnya Anda transfer sendiri, lalu buktinya disimpan di return ini.',
}

type ReturnFormProps = { delivery: ReturnableDelivery; onClose: () => void; onCreated: (order: ReturnOrder) => void }

/** What was damaged and what both sides agreed on. Nothing is filled in for them, and all of it is required */
export function ReturnForm({ delivery, onClose, onCreated }: ReturnFormProps) {
  const returnable = delivery.items.filter(({ rest }) => rest > 0)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const { control, register, handleSubmit, setError, clearErrors, getValues, watch, formState: { errors } } = useForm<ReturnFormValues>({
    defaultValues: { items: {}, photo: null, reason: '', approved_by: '', resolution: null },
  })
  const resolution = watch('resolution')
  const create = useReturnAction(createReturnOrder, onCreated)

  const submit = handleSubmit(({ items, photo, reason, approved_by, resolution }) =>
    create.mutate(
      {
        delivery_order_id: delivery.id,
        items: Object.entries(items).flatMap(([item_id, quantity]) => (quantity > 0 ? [{ item_id, quantity }] : [])),
        photo: photo!.file!,
        reason: reason.trim(),
        approved_by: approved_by.trim(),
        resolution: resolution!,
      },
      {
        onError: (error) => {
          const message = applyFieldErrors(error, (name, text) => {
            if (!(name in getValues())) return false
            setError(name as keyof ReturnFormValues, { message: text })
            return true
          })
          if (message) setError('root', { message })
        },
      },
    ),
  )

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Buat Return"
      width={520}
      onSubmit={(event) => {
        clearErrors()
        void submit(event)
      }}
      submitLabel={create.isPending ? 'Menerbitkan...' : 'Terbitkan Return'}
      isSaving={create.isPending}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        {delivery.do_no}, {delivery.buyer_name}
      </p>
      <Field label="Jumlah yang rusak" error={errors.items?.message as string | undefined}>
        <Controller
          name="items"
          control={control}
          rules={{ validate: (items) => Object.values(items).some((quantity) => quantity > 0) || 'Isi jumlah yang rusak minimal untuk 1 produk' }}
          render={({ field }) => (
            <div className="flex flex-col gap-4">
              {returnable.map(({ item_id, product_name, unit, rest }) => (
                <QuantityField key={item_id} name={product_name} unit={unit} rest={rest} restLabel="dari" value={field.value[item_id] ?? 0} onChange={(quantity) => field.onChange({ ...field.value, [item_id]: quantity })} />
              ))}
            </div>
          )}
        />
      </Field>
      <Field label="Foto barang rusak" error={errors.photo?.message}>
        <Controller
          name="photo"
          control={control}
          rules={{ validate: (photo) => photo !== null || 'Foto barang rusak wajib diunggah' }}
          render={({ field }) => <AttachmentUpload value={field.value} onChange={field.onChange} onPreview={setPreview} maxSizeMb={10} />}
        />
      </Field>
      <Field label="Alasan" error={errors.reason?.message}>
        <TextField
          {...register('reason', { validate: (value) => Boolean(value.trim()) || 'Alasan wajib diisi' })}
          placeholder="Contoh: botol retak saat diterima"
          error={Boolean(errors.reason)}
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Alasan' } }}
        />
      </Field>
      <Field label="Disetujui customer (nama)" error={errors.approved_by?.message}>
        <TextField
          {...register('approved_by', { validate: (value) => Boolean(value.trim()) || 'Nama yang menyetujui wajib diisi' })}
          placeholder="Nama orangnya di pihak customer"
          error={Boolean(errors.approved_by)}
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Disetujui customer' } }}
        />
      </Field>
      <Field label="Penyelesaian" error={errors.resolution?.message} hint={resolution ? RESOLUTION_HINTS[resolution] : undefined}>
        <Controller
          name="resolution"
          control={control}
          rules={{ validate: (value) => value !== null || 'Pilih barang pengganti atau uang kembali' }}
          render={({ field }) => <SegmentedChoice label="Penyelesaian" options={RESOLUTIONS} value={field.value} onChange={field.onChange} />}
        />
      </Field>
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">Setelah terbit, return tidak bisa diubah. Kalau salah, batalkan dengan alasan.</p>
      <AttachmentPreviewModal attachment={preview} title="Foto barang rusak" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required>{label}</FieldLabel>
      {children}
      {error ? <p role="alert" className="text-xs text-[#d32f2f]">{error}</p> : hint && <p className="text-xs leading-[1.4] text-[#6a7789]">{hint}</p>}
    </div>
  )
}
