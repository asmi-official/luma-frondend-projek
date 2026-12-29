import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { createDeliveryOrder, downloadDeliveryNote } from '../../api/deliveryOrder'
import { SALES_ORDERS_QUERY_KEY, type SalesOrder } from '../../api/salesOrder'
import { applyFieldErrors } from '../../lib/apiError'
import { formatNumber } from '../../utils/currency'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { CarrierFields } from './CarrierFields'
import { DeliveryTextField } from './DeliveryFields'
import { toDeliveryPayload, type DeliveryForm } from './deliveryForm'
import { deliveryProgress } from './deliveryProgress'
import { QuantityField } from './QuantityField'

type CreateDeliveryProps = { order: SalesOrder; onClose: () => void; onCreated: (order: SalesOrder) => void }

/** The next delivery of an order: everything that is left, unless the team sends it in parts */
export function CreateDelivery({ order, onClose, onCreated }: CreateDeliveryProps) {
  const queryClient = useQueryClient()
  const open = deliveryProgress(order.items, order.deliveries).filter(({ rest }) => rest > 0)
  const [quantities, setQuantities] = useState<Record<string, number>>(() => Object.fromEntries(open.map(({ item, rest }) => [item.id, rest])))
  const left = open.flatMap(({ item, rest }) => (rest > quantities[item.id] ? [`${formatNumber(rest - quantities[item.id])} ${item.unit} ${item.product_name}`] : []))

  const form = useForm<DeliveryForm>({
    defaultValues: {
      address: order.address ?? '',
      recipient_name: order.contact_name,
      carrier: 'team',
      sender_name: '',
      service: null,
      courier: '',
      driver_phone: '',
      vehicle_no: '',
      shipping_paid_by: null,
      shipping_cost: null,
    },
  })
  const { handleSubmit, setError, clearErrors, getValues, formState: { errors } } = form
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
        if (!(name in getValues())) return false
        setError(name as keyof DeliveryForm, { message: text }, { shouldFocus: true })
        return true
      })
      if (message) setError('root', { message })
    },
  })

  const submit = handleSubmit((values) => {
    const items = open.map(({ item }) => ({ item_id: item.id, quantity: quantities[item.id] })).filter(({ quantity }) => quantity > 0)
    if (items.length === 0) return setError('root', { message: 'Isi jumlah yang dikirim minimal untuk 1 produk' })
    create.mutate({ ...toDeliveryPayload(values), orderId: order.id, items })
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
      <FormProvider {...form}>
        <DeliveryTextField name="address" label="Alamat Kirim" placeholder="Alamat tujuan" maxLength={500} />
        <DeliveryTextField name="recipient_name" label="Nama Penerima" placeholder="Yang menandatangani surat jalan" maxLength={100} />
        <CarrierFields />
      </FormProvider>
    </FormDrawer>
  )
}
