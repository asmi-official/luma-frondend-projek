import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { createDeliveryOrder, downloadDeliveryNote, type DeliveryOrderForm } from '../../api/deliveryOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { applyFieldErrors } from '../../lib/apiError'
import { formatNumber, parseRupiah } from '../../utils/currency'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import { deliveryProgress } from './deliveryProgress'

const FIELDS: { name: keyof DeliveryOrderForm; label: string; placeholder: string; maxLength: number; required?: string }[] = [
  { name: 'address', label: 'Alamat Kirim', placeholder: 'Alamat tujuan', maxLength: 500, required: 'Alamat kirim wajib diisi' },
  { name: 'recipient_name', label: 'Nama Penerima', placeholder: 'Yang menandatangani surat jalan', maxLength: 100, required: 'Nama penerima wajib diisi' },
  { name: 'sender_name', label: 'Nama Pengirim', placeholder: 'Boleh kosong', maxLength: 100 },
]

type CreateDeliveryProps = { order: SalesOrder; onClose: () => void; onCreated: (order: SalesOrder) => void }

/** The next delivery of an order: everything that is left, unless the team sends it in parts */
export function CreateDelivery({ order, onClose, onCreated }: CreateDeliveryProps) {
  const queryClient = useQueryClient()
  const open = deliveryProgress(order.items, order.deliveries).filter(({ rest }) => rest > 0)
  const [quantities, setQuantities] = useState<Record<string, number>>(() => Object.fromEntries(open.map(({ item, rest }) => [item.id, rest])))
  const left = open.flatMap(({ item, rest }) => (rest > quantities[item.id] ? [`${formatNumber(rest - quantities[item.id])} ${item.unit} ${item.product_name}`] : []))

  const { register, handleSubmit, setError, clearErrors, formState: { errors } } = useForm<DeliveryOrderForm>({
    defaultValues: { address: order.address ?? '', recipient_name: order.contact_name, sender_name: '' },
  })
  const create = useMutation({
    mutationFn: createDeliveryOrder,
    onSuccess: ({ delivery_id, order: updated }) => {
      onCreated(updated)
      // When this fails the note is still one press away in the delivery's card
      const delivery = updated.deliveries.find(({ id }) => id === delivery_id)
      if (delivery) downloadDeliveryNote({ orderId: order.id, delivery }).catch(() => undefined)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: SALES_ORDERS_QUERY_KEY }),
    onError: (error) => {
      const message = applyFieldErrors(error, (name, text) => {
        const field = FIELDS.find((known) => known.name === name)
        if (field) setError(field.name, { message: text }, { shouldFocus: true })
        return Boolean(field)
      })
      if (message) setError('root', { message })
    },
  })

  const submit = handleSubmit((values) => {
    const items = open.map(({ item }) => ({ item_id: item.id, quantity: quantities[item.id] })).filter(({ quantity }) => quantity > 0)
    if (items.length === 0) return setError('root', { message: 'Isi jumlah yang dikirim minimal untuk 1 produk' })
    create.mutate({ ...values, orderId: order.id, items })
  })

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Buat DO"
      width={520}
      onSubmit={(event) => {
        clearErrors()
        void submit(event)
      }}
      submitLabel={create.isPending ? 'Membuat...' : 'Buat dan Unduh PDF'}
      isSaving={create.isPending}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      <p className="text-[13px] leading-[1.5] text-[#6a7789]">
        {order.so_no}, {order.buyer_name}
      </p>
      <div className="flex w-full flex-col gap-4">
        <FieldLabel hint="Sudah terisi semua sisanya. Kurangi kalau dikirim bertahap.">Jumlah yang dikirim</FieldLabel>
        {open.map(({ item, rest }) => (
          <QuantityField key={item.id} name={item.product_name} unit={item.unit} rest={rest} value={quantities[item.id]} onChange={(quantity) => setQuantities((current) => ({ ...current, [item.id]: quantity }))} />
        ))}
      </div>
      {left.length > 0 && <p className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">Sisa {left.join(', ')} tetap tercatat dan bisa dikirim dengan DO berikutnya.</p>}
      {FIELDS.map(({ name, label, placeholder, maxLength, required }) => (
        <div key={name} className="flex w-full flex-col gap-2">
          <FieldLabel required={Boolean(required)}>{label}</FieldLabel>
          <TextField
            {...register(name, { validate: (value) => !required || Boolean(value.trim()) || required })}
            placeholder={placeholder}
            error={Boolean(errors[name])}
            helperText={errors[name]?.message}
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength, 'aria-label': label } }}
          />
        </div>
      ))}
    </FormDrawer>
  )
}

type QuantityFieldProps = { name: string; unit: string; rest: number; value: number; onChange: (quantity: number) => void }

function QuantityField({ name, unit, rest, value, onChange }: QuantityFieldProps) {
  return (
    <div className="flex flex-col gap-2 text-[13px] leading-[1.4]">
      <div className="flex justify-between gap-3">
        <span className="min-w-0 font-medium break-words text-[#20242d]">{name}</span>
        <span className="shrink-0 text-[#6a7789]">
          sisa {formatNumber(rest)} {unit}
        </span>
      </div>
      <TextField
        value={formatNumber(value)}
        // Never more than what is left of the order
        onChange={(event) => onChange(Math.min(rest, parseRupiah(event.target.value)))}
        fullWidth
        sx={dialogInputSx}
        slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': `Jumlah ${name}` }, input: { endAdornment: <InputAdornment position="end" disableTypography className="text-[13px] text-[#6a7789]">{unit}</InputAdornment> } }}
      />
    </div>
  )
}
