import { Landmark } from 'lucide-react'
import { useState } from 'react'
import { usePayInvoice, type SalesInvoice } from '../../api/salesInvoice'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { FormErrorMessage } from '../global/FormDrawer'
import PaymentChoice, { type PaymentSelection } from '../menu-pelanggan/PaymentChoice'
import TransferPayment from './TransferPayment'

type Picked = PaymentSelection | 'transfer' | null

const isComplete = ({ method, bank, ewallet }: PaymentSelection) => (method !== 'VA' || bank) && (method !== 'E-WALLET' || ewallet)

/** Through Midtrans, or straight to the branch's bank account */
export default function InvoicePayment({ invoice, onStarted }: { invoice: SalesInvoice; onStarted: () => void }) {
  const { methods, banks, ewallets, transfer } = invoice.options
  // After a refused proof the customer most likely sends a better one
  const [picked, setPicked] = useState<Picked>(transfer && (invoice.transfer || methods.length === 0) ? 'transfer' : null)
  const pay = usePayInvoice(invoice.id)
  const online = picked === 'transfer' ? null : picked
  const label = invoice.due_now < invoice.remaining ? 'Bayar DP' : invoice.status === 'confirmed' ? 'Bayar' : 'Bayar Sisa'

  if (methods.length === 0 && !transfer) {
    return <p className="rounded-2xl bg-white p-4 text-sm leading-[1.5] text-[#6a7789]">Pembayaran online belum tersedia. Hubungi {invoice.branch.name} untuk cara membayarnya.</p>
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 sm:p-6">
      <h2 className="text-base font-semibold text-[#20242d]">Pilih cara bayar</h2>
      <div className="flex flex-col gap-2">
        <PaymentChoice methods={methods} banks={banks} ewallets={ewallets} value={online} onChange={setPicked} />
        {transfer && (
          <div className={`rounded-xl border ${picked === 'transfer' ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white'}`}>
            <button type="button" role="radio" aria-checked={picked === 'transfer'} onClick={() => setPicked('transfer')} className="flex w-full items-center gap-3 px-4 py-3 text-left">
              <Landmark size={20} className="shrink-0 text-[#4e5bd6]" />
              <span className="flex flex-col leading-[1.4]">
                <span className="text-sm font-semibold text-[#20242d]">Transfer Bank</span>
                <span className="text-xs text-[#6a7789]">Ke rekening {transfer.bank_name}, lalu kirim buktinya</span>
              </span>
            </button>
            {picked === 'transfer' && <TransferPayment invoice={invoice} account={transfer} />}
          </div>
        )}
      </div>
      {picked !== 'transfer' && methods.length > 0 && (
        <>
          <FormErrorMessage message={pay.isError ? getApiErrorMessage(pay.error, 'Pembayaran gagal dibuat. Silakan coba lagi.') : null} />
          <button
            type="button"
            disabled={!online || !isComplete(online) || pay.isPending}
            onClick={() => online && pay.mutate({ payment_method: online.method, bank: online.bank, ewallet: online.ewallet }, { onSuccess: onStarted })}
            className="h-12 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:bg-[#c9cdf2]"
          >
            {pay.isPending ? 'Menyiapkan...' : `${label} ${formatRupiahWithPrefix(invoice.due_now)}`}
          </button>
        </>
      )}
    </section>
  )
}
