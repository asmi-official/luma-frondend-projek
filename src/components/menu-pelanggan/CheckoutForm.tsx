import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { CustomerPaymentMethod } from '../../api/customerMenu'
import { useCreateCustomerOrder } from '../../api/customerOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { customerOrderPath } from '../../lib/publicPaths'
import { formatRupiahWithPrefix } from '../../utils/currency'
import PaymentChoice, { type PaymentSelection } from './PaymentChoice'
import type { MenuOrder } from './useMenuOrder'

type CheckoutFormProps = {
  /** Links the submit button in the sheet's footer to this form */
  id: string
  branchId: string
  methods: CustomerPaymentMethod[]
  order: MenuOrder
  onSubmittingChange: (isSubmitting: boolean) => void
}

/** What is still missing, in the order of the form */
function findProblem(name: string, phone: string, { method, bank, ewallet }: PaymentSelection) {
  if (!name.trim()) return 'Isi nama Anda dulu.'
  if (!/^(\+?62|0)8\d{7,11}$/.test(phone.replace(/[\s-]/g, ''))) return 'Isi nomor WhatsApp yang benar, mis. 081234567890.'
  if (method === 'VA' && !bank) return 'Pilih bank untuk Virtual Account.'
  if (method === 'E-WALLET' && !ewallet) return 'Pilih e-wallet yang dipakai.'
  return null
}

/** Who orders and how they pay; a saved order opens its own page to pay */
export default function CheckoutForm({ id, branchId, methods, order, onSubmittingChange }: CheckoutFormProps) {
  const navigate = useNavigate()
  const create = useCreateCustomerOrder()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [ovoPhone, setOvoPhone] = useState('')
  const [payment, setPayment] = useState<PaymentSelection>({ method: methods[0] })
  const [problem, setProblem] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const missing = findProblem(name, phone, payment)
    setProblem(missing)
    if (missing || create.isPending) return

    onSubmittingChange(true)
    try {
      const { method, bank, ewallet } = payment
      const created = await create.mutateAsync({
        company_id: branchId,
        customer_name: name,
        customer_phone: phone,
        payment_method: method,
        bank,
        ewallet,
        ...(ewallet === 'ovo' && ovoPhone.trim() && { phone: ovoPhone }),
        items: order.lines.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
        total: order.total,
      })
      order.clear()
      navigate(customerOrderPath(created.id))
    } catch (error) {
      setProblem(getApiErrorMessage(error, 'Pesanan belum terkirim. Periksa koneksi internet lalu coba lagi.'))
    } finally {
      onSubmittingChange(false)
    }
  }

  return (
    <form id={id} onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-4">
      <CheckoutField label="Nama" value={name} onChange={setName} autoComplete="name" placeholder="Nama pemesan" maxLength={100} />
      <CheckoutField
        label="Nomor WhatsApp"
        hint="Untuk invoice dan kabar pesanan Anda"
        value={phone}
        onChange={setPhone}
        type="tel"
        autoComplete="tel"
        placeholder="081234567890"
      />
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-[#20242d]">Metode Pembayaran</p>
        <PaymentChoice methods={methods} value={payment} onChange={setPayment} />
      </div>
      {payment.ewallet === 'ovo' && (
        <CheckoutField label="Nomor OVO" hint="Kosongkan kalau sama dengan nomor WhatsApp" value={ovoPhone} onChange={setOvoPhone} type="tel" placeholder="081234567890" />
      )}
      <div className="flex items-center justify-between rounded-xl bg-[#f7f8fc] px-4 py-3">
        <span className="text-sm text-[#6a7789]">Total ({order.portions} porsi)</span>
        <span className="text-base font-semibold text-[#4e5bd6]">{formatRupiahWithPrefix(order.total)}</span>
      </div>
      {problem && (
        <p role="alert" className="rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-[13px] leading-[1.5] text-[#a72131]">
          {problem}
        </p>
      )}
    </form>
  )
}

type CheckoutFieldProps = {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'tel'
  autoComplete?: string
  placeholder: string
  maxLength?: number
}

function CheckoutField({ label, hint, value, onChange, type = 'text', ...input }: CheckoutFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[#20242d]">{label}</label>
      <input
        {...input}
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={hint && `${id}-hint`}
        // 16px keeps iPhones from zooming in on the field
        className="h-12 rounded-xl border border-[#e4e6ed] bg-white px-4 text-base text-[#20242d] outline-none placeholder:text-[#8f99a7] focus:border-[#4e5bd6]"
      />
      {hint && <p id={`${id}-hint`} className="text-xs text-[#6a7789]">{hint}</p>}
    </div>
  )
}
