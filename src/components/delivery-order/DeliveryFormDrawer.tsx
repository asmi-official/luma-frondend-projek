import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { downloadDeliveryNote, type CreateDeliveryOrderPayload, type DeliveryOrder } from '../../api/deliveryOrder'
import { RETURN_ORDERS_QUERY_KEY } from '../../api/returnOrder'
import { SALES_ORDERS_QUERY_KEY } from '../../api/salesOrder'
import { applyFieldErrors } from '../../lib/apiError'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { CarrierFields } from './CarrierFields'
import { DeliveryTextField } from './DeliveryFields'
import { newDeliveryForm, toDeliveryPayload, type DeliveryForm } from './deliveryForm'

type DeliveryFormDrawerProps = {
  title: string
  /** What it is for: the numbers and the customer */
  subtitle: string
  orderId: string
  address: string
  recipient: string
  /** What keeps the delivery from being made, besides the fields here */
  findProblem?: () => string | null
  /** Makes the delivery and answers with it, or undefined when it is not in the reply */
  onSend: (shipping: Omit<CreateDeliveryOrderPayload, 'orderId' | 'items'>) => Promise<DeliveryOrder | undefined>
  onClose: () => void
  /** What is sent, above the address */
  children: ReactNode
}

/** Where a delivery goes and who takes it along; the note is downloaded as soon as it is made */
export function DeliveryFormDrawer({ title, subtitle, orderId, address, recipient, findProblem, onSend, onClose, children }: DeliveryFormDrawerProps) {
  const queryClient = useQueryClient()
  const form = useForm<DeliveryForm>({ defaultValues: newDeliveryForm(address, recipient) })
  const { handleSubmit, setError, clearErrors, getValues, formState: { errors } } = form
  const create = useMutation({
    mutationFn: async (values: DeliveryForm) => {
      const delivery = await onSend(toDeliveryPayload(values))
      // When this fails the note is still one press away in the delivery's card
      if (delivery) downloadDeliveryNote({ orderId, delivery }).catch(() => undefined)
    },
    onSettled: () => [SALES_ORDERS_QUERY_KEY, RETURN_ORDERS_QUERY_KEY].forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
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
    const problem = findProblem?.()
    if (problem) return setError('root', { message: problem })
    create.mutate(values)
  })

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
      submitLabel={create.isPending ? 'Membuat...' : 'Buat dan Unduh PDF'}
      isSaving={create.isPending}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{subtitle}</p>
      {children}
      <FormProvider {...form}>
        <DeliveryTextField name="address" label="Alamat Kirim" placeholder="Alamat tujuan" maxLength={500} />
        <DeliveryTextField name="recipient_name" label="Nama Penerima" placeholder="Yang menandatangani surat jalan" maxLength={100} />
        <CarrierFields />
      </FormProvider>
    </FormDrawer>
  )
}
