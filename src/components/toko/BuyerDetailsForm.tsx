import { useForm, type FieldPath } from 'react-hook-form'
import type { BuyerDetails } from '../../api/buyerOrder'
import { applyFieldErrors } from '../../lib/apiError'

type Field = { name: FieldPath<BuyerDetails>; label: string; placeholder: string; maxLength: number; required?: string; type?: 'tel'; autoComplete?: string; isLong?: boolean }

const FIELDS: Field[] = [
  { name: 'buyer_name', label: 'Nama Usaha', placeholder: 'Nama usaha Anda', maxLength: 150, required: 'Nama usaha wajib diisi', autoComplete: 'organization' },
  { name: 'contact_name', label: 'Nama Penerima', placeholder: 'Nama penerima', maxLength: 100, required: 'Nama penerima wajib diisi', autoComplete: 'name' },
  { name: 'contact_phone', label: 'Nomor WhatsApp', placeholder: '081234567890', maxLength: 20, required: 'Nomor WhatsApp wajib diisi', type: 'tel', autoComplete: 'tel' },
  { name: 'address', label: 'Alamat Pengiriman', placeholder: 'Alamat lengkap', maxLength: 500, required: 'Alamat pengiriman wajib diisi', autoComplete: 'street-address', isLong: true },
  { name: 'customer_po_no', label: 'Nomor PO', placeholder: 'Nomor PO dari usaha Anda', maxLength: 100 },
  { name: 'note', label: 'Catatan', placeholder: 'Contoh: label pakai merek sendiri', maxLength: 500, isLong: true },
]

type BuyerDetailsFormProps = {
  /** Links the submit button in the page's footer to this form */
  id: string
  defaults: Partial<BuyerDetails>
  /** Rejects with the API's error, which is then shown on its field or above the button */
  onSubmit: (details: BuyerDetails) => Promise<void>
}

/** Who orders and where it goes */
export default function BuyerDetailsForm({ id, defaults, onSubmit }: BuyerDetailsFormProps) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<BuyerDetails>({
    defaultValues: { buyer_name: '', contact_name: '', contact_phone: '', address: '', customer_po_no: '', note: '', ...defaults },
  })

  const submit = async (details: BuyerDetails) => {
    try {
      await onSubmit(details)
    } catch (error) {
      const message = applyFieldErrors(error, (name, text) => {
        const field = FIELDS.find((known) => known.name === name)
        if (field) setError(field.name, { message: text }, { shouldFocus: true })
        return Boolean(field)
      })
      if (message) setError('root', { message })
    }
  }

  return (
    <form id={id} onSubmit={(event) => void handleSubmit(submit)(event)} noValidate className="flex flex-col gap-4 rounded-[18px] bg-white p-4 shadow-[0_6px_18px_#4350c412]">
      <h2 className="font-semibold">Data pemesan</h2>
      {FIELDS.map(({ name, label, required, isLong, ...input }) => {
        const error = errors[name]?.message
        const shared = {
          ...input,
          ...register(name, { required }),
          id: `${id}-${name}`,
          'aria-invalid': Boolean(error),
          // 16px keeps iPhones from zooming in on the field
          className: `w-full rounded-xl border bg-white px-4 text-base outline-none placeholder:text-[#7d8796] focus:border-[#4e5bd6] ${error ? 'border-[#d1293d]' : 'border-[#dfe3ec]'}`,
        }
        return (
          <div key={name} className="flex flex-col gap-1.5">
            <label htmlFor={shared.id} className="text-sm font-medium">
              {label} {!required && <span className="font-normal text-[#5d6979]">(boleh kosong)</span>}
            </label>
            {isLong ? <textarea {...shared} rows={2} className={`${shared.className} py-3`} /> : <input {...shared} className={`${shared.className} h-12`} />}
            {error && <p className="text-xs text-[#d1293d]">{error}</p>}
          </div>
        )
      })}
      {errors.root && (
        <p role="alert" className="rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-[13px] leading-[1.5] text-[#a72131]">
          {errors.root.message}
        </p>
      )}
    </form>
  )
}
