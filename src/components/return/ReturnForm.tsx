import TextField from '@mui/material/TextField'
import type { UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ReturnResolution } from '../../api/returnOrder'
import { applyFieldErrors } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { QuantityField } from '../delivery-order/QuantityField'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import SegmentedChoice from '../global/SegmentedChoice'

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

/** What both sides agreed on */
export type ReturnAgreement = {
  items: { item_id: string; quantity: number }[]
  photo: File
  reason: string
  approved_by: string
  resolution: ReturnResolution
}

type ReturnFormProps = {
  title: string
  /** The document the goods came with */
  subtitle: string
  items: { item_id: string; name: string; unit: string; rest: number }[]
  /** Amounts like 2,5 liter */
  hasDecimals?: boolean
  /** Who agrees on the other side, e.g. "customer" */
  otherParty: string
  resolutionHints: Record<ReturnResolution, string>
  /** What issuing it does besides, e.g. to the stock */
  note?: string
  send: Pick<UseMutationResult<unknown, Error, ReturnAgreement>, 'mutate' | 'isPending'>
  onClose: () => void
}

/** What was damaged and what both sides agreed on. Nothing is filled in for them, and all of it is required */
export function ReturnForm({ title, subtitle, items, hasDecimals, otherParty, resolutionHints, note, send, onClose }: ReturnFormProps) {
  const returnable = items.filter(({ rest }) => rest > 0)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const { control, register, handleSubmit, setError, clearErrors, getValues, watch, formState: { errors } } = useForm<ReturnFormValues>({
    defaultValues: { items: {}, photo: null, reason: '', approved_by: '', resolution: null },
  })
  const resolution = watch('resolution')

  const submit = handleSubmit(({ items, photo, reason, approved_by, resolution }) =>
    send.mutate(
      {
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
      title={title}
      width={520}
      onSubmit={(event) => {
        clearErrors()
        void submit(event)
      }}
      submitLabel={send.isPending ? 'Menerbitkan...' : 'Terbitkan Return'}
      isSaving={send.isPending}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">
        {subtitle}
      </p>
      <LabeledField label="Jumlah yang rusak" error={errors.items?.message as string | undefined}>
        <Controller
          name="items"
          control={control}
          rules={{ validate: (items) => Object.values(items).some((quantity) => quantity > 0) || 'Isi jumlah yang rusak minimal untuk 1 barang' }}
          render={({ field }) => (
            <div className="flex flex-col gap-4">
              {returnable.map(({ item_id, name, unit, rest }) => (
                <QuantityField key={item_id} name={name} hasDecimals={hasDecimals} unit={unit} rest={rest} restLabel="dari" value={field.value[item_id] ?? 0} onChange={(quantity) => field.onChange({ ...field.value, [item_id]: quantity })} />
              ))}
            </div>
          )}
        />
      </LabeledField>
      <LabeledField label="Foto barang rusak" error={errors.photo?.message}>
        <Controller
          name="photo"
          control={control}
          rules={{ validate: (photo) => photo !== null || 'Foto barang rusak wajib diunggah' }}
          render={({ field }) => <AttachmentUpload value={field.value} onChange={field.onChange} onPreview={setPreview} maxSizeMb={10} />}
        />
      </LabeledField>
      <LabeledField label="Alasan" error={errors.reason?.message}>
        <TextField
          {...register('reason', { validate: (value) => Boolean(value.trim()) || 'Alasan wajib diisi' })}
          placeholder="Contoh: botol retak saat diterima"
          error={Boolean(errors.reason)}
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Alasan' } }}
        />
      </LabeledField>
      <LabeledField label={`Disetujui ${otherParty} (nama)`} error={errors.approved_by?.message}>
        <TextField
          {...register('approved_by', { validate: (value) => Boolean(value.trim()) || 'Nama yang menyetujui wajib diisi' })}
          placeholder={`Nama orangnya di pihak ${otherParty}`}
          error={Boolean(errors.approved_by)}
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { maxLength: 100, 'aria-label': `Disetujui ${otherParty}` } }}
        />
      </LabeledField>
      <LabeledField label="Penyelesaian" error={errors.resolution?.message} hint={resolution ? resolutionHints[resolution] : undefined}>
        <Controller
          name="resolution"
          control={control}
          rules={{ validate: (value) => value !== null || 'Pilih barang pengganti atau uang kembali' }}
          render={({ field }) => <SegmentedChoice label="Penyelesaian" options={RESOLUTIONS} value={field.value} onChange={field.onChange} />}
        />
      </LabeledField>
      {note && <InfoNote>{note}</InfoNote>}
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">Setelah terbit, return tidak bisa diubah. Kalau salah, batalkan dengan alasan.</p>
      <AttachmentPreviewModal attachment={preview} title="Foto barang rusak" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}
