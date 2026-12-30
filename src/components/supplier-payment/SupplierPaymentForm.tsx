import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAnswerSupplierPayment, type SupplierPayment } from '../../api/supplierPayment'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'

// 16px keeps iPhones from zooming in on the field
const INPUT = 'w-full rounded-xl border border-[#dfe3ec] bg-white px-4 text-base outline-none placeholder:text-[#7d8796] focus:border-[#4e5bd6]'
const PRIMARY = 'flex h-12 items-center justify-center gap-2 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:bg-[#c9cdf2]'
const SECONDARY = 'h-12 rounded-xl border border-[#4e5bd6] bg-white px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]'

/** The supplier checked their account: the money is there, or not yet */
export default function SupplierPaymentForm({ payment }: { payment: SupplierPayment }) {
  const [name, setName] = useState(payment.supplier.contact)
  const [note, setNote] = useState('')
  const [isDenying, setIsDenying] = useState(false)
  const answer = useAnswerSupplierPayment(payment.id)
  const isIncomplete = !name.trim() || (isDenying && !note.trim())

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isIncomplete) return
    answer.mutate({ name: name.trim(), note: isDenying ? note.trim() : undefined }, { onSuccess: () => setIsDenying(false) })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6">
      <p className="text-[13px] leading-[1.5] text-[#4d5057]">Cek mutasi rekening Anda dulu, jangan hanya melihat fotonya.</p>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
        Nama Anda
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} autoComplete="name" className={`${INPUT} h-12`} />
      </label>
      {isDenying && (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
          Keterangan untuk pembeli
          <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={3} autoFocus placeholder="Contoh: mutasi BCA saya belum ada sampai jam 10 pagi" className={`${INPUT} py-3`} />
        </label>
      )}
      <FormErrorMessage message={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null} />
      <button type="submit" disabled={isIncomplete || answer.isPending} className={PRIMARY}>
        {!isDenying && <Check size={18} />}
        {answer.isPending ? 'Mengirim...' : isDenying ? 'Kirim, Belum Diterima' : 'Uang Sudah Diterima'}
      </button>
      <button type="button" disabled={answer.isPending} onClick={() => setIsDenying(!isDenying)} className={SECONDARY}>
        {isDenying ? 'Kembali' : 'Belum Diterima'}
      </button>
    </form>
  )
}
