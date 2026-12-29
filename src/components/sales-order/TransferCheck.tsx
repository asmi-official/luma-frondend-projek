import { useState } from 'react'
import { acceptTransfer, type SalesOrder } from '../../api/salesOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { useDeliveryAction } from '../delivery-order/useDeliveryAction'
import EvidencePhoto from '../global/EvidencePhoto'
import { FormErrorMessage } from '../global/FormDrawer'
import LabeledField from '../global/LabeledField'
import PanelButton from '../global/PanelButton'
import RupiahInput from '../global/RupiahInput'
import { formatDay, remainingOf } from '../toko/orderStatus'
import { ReasonDialog } from './ReasonDialog'
import { TransferSummary } from './TransferSummary'

type TransferCheckProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

/** Luma cannot see the bank account, so the supplier types what came in. Less than the bill never makes an order paid */
export function TransferCheck({ order, onUpdated }: TransferCheckProps) {
  const due = remainingOf(order)
  const [amount, setAmount] = useState<number | null>(due)
  const [isRefusing, setIsRefusing] = useState(false)
  // A paid order also counts in the stock that is still to be sent
  const accept = useDeliveryAction(acceptTransfer, onUpdated)
  const difference = (amount ?? 0) - due

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[#4e5bd6] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">Cek transfer, {formatDay(order.transfer_proof_at!)}</h3>
      <EvidencePhoto url={order.transfer_proof_url!} title="Bukti transfer" />
      {order.transfers.length > 0 ? <TransferSummary order={order} /> : <BillRow total={due} />}
      <LabeledField label="Uang yang masuk di rekening" hint="Cek di rekening Anda, bukan hanya di fotonya.">
        <RupiahInput label="Uang yang masuk di rekening" placeholder="0" value={amount} onChange={setAmount} />
      </LabeledField>
      {amount !== null && difference !== 0 && <Difference amount={amount} difference={difference} />}
      <FormErrorMessage message={accept.isError ? getApiErrorMessage(accept.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <div className="flex gap-3">
        <button type="button" onClick={() => setIsRefusing(true)} disabled={accept.isPending} className="h-11 min-w-0 flex-1 rounded-xl border border-[#f2c7ce] bg-white px-2 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
          Bukti Tidak Sah
        </button>
        <PanelButton disabled={!amount || accept.isPending} onClick={() => amount && accept.mutate({ id: order.id, amount })}>
          {accept.isPending ? 'Menyimpan...' : difference < 0 ? 'Tagih Sisanya' : 'Sudah Lunas'}
        </PanelButton>
      </div>
      {isRefusing && <ReasonDialog kind="transfer" order={order} onClose={() => setIsRefusing(false)} onDone={onUpdated} />}
    </section>
  )
}

const BillRow = ({ total }: { total: number }) => (
  <p className="flex justify-between gap-4 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] text-[#6a7789]">
    Tagihan
    <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(total)}</span>
  </p>
)

function Difference({ amount, difference }: { amount: number; difference: number }) {
  const isShort = difference < 0
  return (
    <>
      <p className="flex justify-between gap-4 rounded-xl border border-[#f1d8c5] bg-[#fff4e8] px-4 py-3 text-sm font-semibold text-[#20242d]">
        {isShort ? 'Kurang' : 'Lebih'}
        <span>{formatRupiahWithPrefix(Math.abs(difference))}</span>
      </p>
      <p className="rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-[13px] leading-[1.5] text-[#4d5057]">
        {isShort
          ? `${formatRupiahWithPrefix(amount)} dicatat. Pesanan belum lunas dan DO belum bisa dibuat sampai uangnya pas. Customer dikabari lewat WhatsApp.`
          : 'Pesanan jadi lunas. Kelebihannya bukan penjualan, jadi kembalikan ke customer dan unggah buktinya.'}
      </p>
    </>
  )
}
