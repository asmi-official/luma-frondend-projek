import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAnswerSupplierOrder, type SupplierOrder } from '../../api/supplierOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'

// 16px keeps iPhones from zooming in on the field
const INPUT = 'w-full rounded-xl border border-[#dfe3ec] bg-white px-4 text-base outline-none placeholder:text-[#7d8796] focus:border-[#4e5bd6]'
const PRIMARY = 'flex h-12 items-center justify-center gap-2 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:bg-[#c9cdf2]'
const SECONDARY = 'h-12 rounded-xl border border-[#4e5bd6] bg-white px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]'

/** The supplier agrees, or says what has to be different */
export default function SupplierAnswerForm({ order }: { order: SupplierOrder }) {
  const [name, setName] = useState(order.supplier.contact)
  const [change, setChange] = useState('')
  const [isChanging, setIsChanging] = useState(false)
  const answer = useAnswerSupplierOrder(order.id)
  const isIncomplete = !name.trim() || (isChanging && !change.trim())

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isIncomplete) return
    answer.mutate({ name: name.trim(), change: isChanging ? change.trim() : undefined }, { onSuccess: () => setIsChanging(false) })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
        Nama Anda
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} autoComplete="name" className={`${INPUT} h-12`} />
      </label>
      {isChanging && (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
          Yang perlu diubah
          <textarea value={change} onChange={(event) => setChange(event.target.value)} maxLength={500} rows={3} autoFocus placeholder="Contoh: stok botol tinggal 300 pcs" className={`${INPUT} py-3`} />
        </label>
      )}
      <FormErrorMessage message={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null} />
      <button type="submit" disabled={isIncomplete || answer.isPending} className={PRIMARY}>
        {!isChanging && <Check size={18} />}
        {answer.isPending ? 'Mengirim...' : isChanging ? 'Kirim Permintaan' : 'Saya Setuju'}
      </button>
      <button type="button" disabled={answer.isPending} onClick={() => setIsChanging(!isChanging)} className={SECONDARY}>
        {isChanging ? 'Kembali' : 'Minta Diubah'}
      </button>
    </form>
  )
}
