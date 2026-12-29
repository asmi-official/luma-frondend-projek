import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useApproveTerms, useRequestTermsChange, type SalesInvoice } from '../../api/salesInvoice'
import { getApiErrorMessage } from '../../lib/apiError'
import { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'

// 16px keeps iPhones from zooming in on the field
const INPUT = 'w-full rounded-xl border border-[#dfe3ec] bg-white px-4 text-base outline-none placeholder:text-[#7d8796] focus:border-[#4e5bd6]'
const PRIMARY = 'flex h-12 items-center justify-center gap-2 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:bg-[#c9cdf2]'
const SECONDARY = 'h-12 rounded-xl border border-[#4e5bd6] bg-white px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]'

/** The customer agrees to DP or Tempo, or says what has to be different */
export function TermsApproval({ invoice }: { invoice: SalesInvoice }) {
  const { terms, customer } = invoice
  const [name, setName] = useState(customer.name)
  const [change, setChange] = useState('')
  const [isChanging, setIsChanging] = useState(false)
  const approve = useApproveTerms(invoice.id)
  const request = useRequestTermsChange(invoice.id)
  const answer = isChanging ? request : approve
  const isPending = approve.isPending || request.isPending
  const isDeposit = terms.payment_term === 'deposit'

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isChanging) request.mutate(change.trim(), { onSuccess: () => setIsChanging(false) })
    else approve.mutate({ name: name.trim(), terms_key: terms.key })
  }

  let rule = 'Dengan menekan Saya Setuju, Anda menyetujui barang, harga, dan jatuh temponya. Setelah itu jadwalnya terkunci.'
  if (isDeposit) rule = `Kalau Anda membatalkan, DP ${terms.deposit_refundable ? 'kembali penuh' : 'tidak kembali'}. Kalau penjual yang membatalkan, DP kembali penuh.`

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6">
      {isChanging ? (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
          Yang perlu diubah
          <textarea value={change} onChange={(event) => setChange(event.target.value)} maxLength={500} rows={3} autoFocus placeholder="Contoh: jatuh temponya minta 45 hari" className={`${INPUT} py-3`} />
        </label>
      ) : (
        <>
          <InfoNote>{rule}</InfoNote>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-[#20242d]">
            Nama Anda
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} autoComplete="name" className={`${INPUT} h-12`} />
          </label>
        </>
      )}
      <FormErrorMessage message={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null} />
      <button type="submit" disabled={isPending || !(isChanging ? change : name).trim()} className={PRIMARY}>
        {!isChanging && <Check size={18} />}
        {isPending ? 'Mengirim...' : isChanging ? 'Kirim Permintaan' : isDeposit ? 'Saya Setuju, Bayar DP' : 'Saya Setuju'}
      </button>
      <button type="button" disabled={isPending} onClick={() => setIsChanging(!isChanging)} className={SECONDARY}>
        {isChanging ? 'Kembali' : 'Minta Diubah'}
      </button>
    </form>
  )
}
