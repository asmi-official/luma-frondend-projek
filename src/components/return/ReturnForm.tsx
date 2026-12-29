import type { UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { ReturnResolution } from '../../api/returnOrder'
import { applyFieldErrors } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import SegmentedChoice from '../global/SegmentedChoice'
import { BillOffset } from './BillOffset'
import { ReasonField } from './ReasonField'
import { RefundAmountField, refundProblem } from './RefundAmountField'
import { toReturnItems, valueOfGoods, type ReturnGoods, type ReturnQuantities } from './returnGoods'
import { ReturnQuantitiesField } from './ReturnQuantitiesField'

type ReturnFormValues = {
  items: ReturnQuantities
  photo: Attachment | null
  reason: string
  resolution: ReturnResolution | null
  refund_amount: number | null
}

const resolutionsFor = (remaining: number): { value: ReturnResolution; label: string }[] => [
  { value: 'replacement', label: 'Barang Pengganti' },
  { value: 'refund', label: remaining > 0 ? 'Potong Tagihan' : 'Uang Kembali' },
]

/** What is proposed to the other side */
export type ReturnProposal = {
  items: { item_id: string; quantity: number }[]
  photo: File
  reason: string
  resolution: ReturnResolution
  refund_amount?: number
}

type ReturnFormProps = {
  title: string
  /** The document the goods came with */
  subtitle: string
  goods: ReturnGoods[]
  /** Amounts like 2,5 liter */
  hasDecimals?: boolean
  /** Who agrees on the other side */
  otherParty: 'Customer' | 'Supplier'
  resolutionHints: Record<ReturnResolution, string>
  /** Of the bill the goods belong to */
  remaining: number
  /** What happens once they agree, e.g. to the stock */
  note: string
  send: Pick<UseMutationResult<unknown, Error, ReturnProposal>, 'mutate' | 'isPending'>
  onClose: () => void
}

/** What was damaged and how it is made up for. Nothing is filled in, and nothing counts before the other side agrees */
export function ReturnForm({ title, subtitle, goods, hasDecimals, otherParty, resolutionHints, remaining, note, send, onClose }: ReturnFormProps) {
  const returnable = goods.filter(({ rest }) => rest > 0)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const { control, handleSubmit, setError, clearErrors, getValues, watch, formState: { errors } } = useForm<ReturnFormValues>({
    defaultValues: { items: {}, photo: null, reason: '', resolution: null, refund_amount: null },
  })
  const resolution = watch('resolution')
  const isRefund = resolution === 'refund'
  const max = valueOfGoods(goods, watch('items'))

  const submit = handleSubmit(({ items, photo, reason, resolution, refund_amount }) =>
    send.mutate(
      { items: toReturnItems(items), photo: photo!.file!, reason: reason.trim(), resolution: resolution!, refund_amount: resolution === 'refund' ? (refund_amount ?? undefined) : undefined },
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
      submitLabel={send.isPending ? 'Mengirim...' : `Kirim ke ${otherParty}`}
      isSaving={send.isPending}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{subtitle}</p>
      <LabeledField label="Jumlah yang rusak" error={errors.items?.message as string | undefined}>
        <Controller
          name="items"
          control={control}
          rules={{ validate: (items) => Object.values(items).some((quantity) => quantity > 0) || 'Isi jumlah yang rusak minimal untuk 1 barang' }}
          render={({ field }) => <ReturnQuantitiesField goods={returnable} value={field.value} onChange={field.onChange} restLabel="diterima" hasDecimals={hasDecimals} showsMoney={isRefund} />}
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
      <Controller
        name="reason"
        control={control}
        rules={{ validate: (value) => Boolean(value.trim()) || 'Alasan wajib diisi' }}
        render={({ field }) => <ReasonField value={field.value} onChange={field.onChange} placeholder="Contoh: botol retak saat diterima" error={errors.reason?.message} />}
      />
      <LabeledField label="Penyelesaian" error={errors.resolution?.message} hint={resolution ? resolutionHints[resolution] : undefined}>
        <Controller
          name="resolution"
          control={control}
          rules={{ validate: (value) => value !== null || 'Pilih barang pengganti atau uang kembali' }}
          render={({ field }) => <SegmentedChoice label="Penyelesaian" options={resolutionsFor(remaining)} value={field.value} onChange={field.onChange} />}
        />
      </LabeledField>
      {isRefund && max > 0 && (
        <Controller
          name="refund_amount"
          control={control}
          rules={{ validate: (amount) => refundProblem(amount, max) ?? true }}
          render={({ field }) => <RefundAmountField label={remaining > 0 ? 'Nilai yang disepakati' : 'Uang yang dikembalikan'} max={max} value={field.value} onChange={field.onChange} error={errors.refund_amount?.message} />}
        />
      )}
      {isRefund && <BillOffset remaining={remaining} refund={watch('refund_amount') ?? max} />}
      <InfoNote>{note}</InfoNote>
      <AttachmentPreviewModal attachment={preview} title="Foto barang rusak" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}
