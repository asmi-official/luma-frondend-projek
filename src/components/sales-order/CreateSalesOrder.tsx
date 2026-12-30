import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useBusinessTypes } from '../../api/businessType'
import type { Cabang } from '../../api/cabang'
import { createSalesOrder, SALES_ORDERS_QUERY_KEY, type SalesOrder, type SalesOrderForm } from '../../api/salesOrder'
import { useShop, type ShopProduct } from '../../api/shop'
import { TRADE_PROMOS_QUERY_KEY } from '../../api/tradePromo'
import { applyFieldErrors } from '../../lib/apiError'
import { useWaitingShares } from '../bonus-share/useWaitingShares'
import { WaitingSharesField } from '../bonus-share/WaitingSharesField'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import { dialogInputSx } from '../global/inputStyles'
import { summarizeCart, toOrderItem, type CartAmounts, type OrderAmount } from '../toko/cart'
import { OrderPromoField } from './OrderPromoField'
import { OrderTermsField } from './OrderTermsField'
import { SalesOrderItemsField } from './SalesOrderItemsField'
import { useOrderPromo } from './useOrderPromo'
import { useOrderTerms } from './useOrderTerms'

type Field = { name: keyof SalesOrderForm; label: string; placeholder: string; maxLength: number; required?: string; hint?: string; isLong?: boolean }

const CUSTOMER_FIELDS: Field[] = [
  { name: 'customer_name', label: 'Nama Customer', placeholder: 'Nama orang atau usahanya', maxLength: 100, required: 'Nama customer wajib diisi' },
  { name: 'customer_phone', label: 'Nomor WhatsApp', placeholder: '081234567890', maxLength: 20, required: 'Nomor WhatsApp wajib diisi', hint: 'Invoice PDF dan link bayarnya dikirim ke nomor ini.' },
]
const EXTRA_FIELDS: Field[] = [
  { name: 'address', label: 'Alamat Kirim', placeholder: 'Boleh kosong', maxLength: 500, isLong: true },
  { name: 'customer_po_no', label: 'Nomor PO Customer', placeholder: 'Boleh kosong', maxLength: 100 },
  { name: 'note', label: 'Catatan', placeholder: 'Boleh kosong', maxLength: 500, isLong: true },
]
const FIELDS = [...CUSTOMER_FIELDS, ...EXTRA_FIELDS]
const EMPTY: SalesOrderForm = { customer_name: '', customer_phone: '', address: '', customer_po_no: '', note: '' }

// The box around a multi-line field already has the padding
const longInputSx = { ...dialogInputSx, '& .MuiOutlinedInput-input': { padding: 0 } }

type CreateSalesOrderProps = { branches: Cabang[]; activeBranchId: string | null; onClose: () => void; onCreated: (order: SalesOrder) => void }

/** A Sales Order for a customer who ordered by phone, chat, or in person */
export function CreateSalesOrder({ branches, activeBranchId, onClose, onCreated }: CreateSalesOrderProps) {
  const queryClient = useQueryClient()
  const { suppliesBulk } = useBusinessTypes()
  const suppliers = branches.filter(({ business_type_id }) => suppliesBulk(business_type_id))
  const [pickedId, setPickedId] = useState(activeBranchId)
  const branch = suppliers.find(({ id }) => id === pickedId) ?? suppliers[0]
  const [amounts, setAmounts] = useState<CartAmounts>({})
  const { data: shop, isPending: isShopPending } = useShop(branch ? (branch.header_id ?? branch.id) : null)
  const products = (shop?.products ?? []).filter(({ company_id }) => company_id === branch?.id)
  // An order belongs to one branch, so products picked before switching branches drop out
  const { lines, total: cartTotal } = summarizeCart({ id: '', name: '', branches: [], products }, amounts)

  const { register, handleSubmit, setError, clearErrors, watch, formState: { errors } } = useForm<SalesOrderForm & { items?: string }>({ defaultValues: EMPTY })
  const [customer_name, customer_phone] = watch(['customer_name', 'customer_phone'])
  const promo = useOrderPromo({ query: branch && lines.length > 0 ? { company_id: branch.id, customer_phone: customer_phone.trim(), items: lines.map(toOrderItem) } : null, total: cartTotal })
  const waiting = useWaitingShares({ company_id: branch?.id, phone: customer_phone, total: promo.total })
  const total = waiting.total
  const terms = useOrderTerms({ total, phone: customer_phone })
  const create = useMutation({
    mutationFn: createSalesOrder,
    onSuccess: onCreated,
    // A promo that was used has less of its limit left
    onSettled: () => [SALES_ORDERS_QUERY_KEY, TRADE_PROMOS_QUERY_KEY].forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
    onError: (error) => {
      const message = applyFieldErrors(error, (name, text) => {
        const field = FIELDS.find((known) => known.name === name)
        if (!field) return terms.showError(name, text)
        setError(field.name, { message: text }, { shouldFocus: true })
        return true
      })
      if (message) setError('root', { message })
    },
  })

  const submit = handleSubmit((values) => {
    if (lines.length === 0) return setError('items', { message: 'Pilih minimal 1 produk' })
    const payload = terms.read()
    if (payload) create.mutate({ ...values, ...payload, ...promo.payload, ...waiting.payload, company_id: branch.id, total: promo.total, items: lines.map(toOrderItem) })
  })

  const changeAmount = (product: ShopProduct, amount: OrderAmount) => {
    clearErrors('items')
    setAmounts((current) => ({ ...current, [product.id]: amount }))
  }

  const renderField = ({ name, label, placeholder, maxLength, required, hint, isLong }: Field) => (
    <div key={name} className="flex w-full flex-col gap-2">
      <FieldLabel required={Boolean(required)} hint={hint}>{label}</FieldLabel>
      <TextField
        {...register(name, { required })}
        type={name === 'customer_phone' ? 'tel' : 'text'}
        placeholder={placeholder}
        error={Boolean(errors[name])}
        helperText={errors[name]?.message}
        multiline={isLong}
        fullWidth
        sx={isLong ? longInputSx : dialogInputSx}
        slotProps={{ htmlInput: { maxLength, 'aria-label': label } }}
      />
    </div>
  )

  return (
    <FormDrawer
      open
      onClose={onClose}
      title="Buat Sales Order"
      width={520}
      onSubmit={(event) => {
        clearErrors()
        void submit(event)
      }}
      submitLabel={create.isPending ? 'Membuat...' : 'Kirim Invoice'}
      isSaving={create.isPending || !branch || terms.isOverLimit || promo.isCounting || (lines.length > 0 && waiting.isTooMuch)}
    >
      <FormErrorMessage message={errors.root?.message ?? null} />
      {!branch && <p className="text-sm text-[#6a7789]">Pilih jenis usaha Supply Chain atau Keduanya di menu Cabang dulu.</p>}
      {CUSTOMER_FIELDS.map(renderField)}
      {suppliers.length > 1 && (
        <div className="flex w-full flex-col gap-2">
          <FieldLabel required>Cabang</FieldLabel>
          <TextField select value={branch.id} onChange={(event) => setPickedId(event.target.value)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { 'aria-label': 'Cabang' } }}>
            {suppliers.map(({ id, company_name }) => (
              <MenuItem key={id} value={id}>{company_name}</MenuItem>
            ))}
          </TextField>
        </div>
      )}
      <SalesOrderItemsField products={products} isLoading={isShopPending} lines={lines} total={cartTotal} onChange={changeAmount} error={errors.items?.message} />
      <OrderPromoField promo={promo} />
      <WaitingSharesField waiting={waiting} />
      <OrderTermsField terms={terms} total={total} customer={{ phone: customer_phone, name: customer_name.trim() }} />
      {EXTRA_FIELDS.map(renderField)}
    </FormDrawer>
  )
}
