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
import { formatDay } from '../toko/orderStatus'
import { ReasonDialog } from './ReasonDialog'
import { TransferDifference } from './TransferDifference'
import { TransferSummary } from './TransferSummary'

type TransferCheckProps = { order: SalesOrder; onUpdated: (order: SalesOrder) => void }

/** Luma cannot see the bank account, so the supplier types what came in. Less than the bill never makes an order paid */
export function TransferCheck({ order, onUpdated }: TransferCheckProps) {
  const { due_now: due, remaining } = order.bill
  const isDeposit = due < remaining
  const [amount, setAmount] = useState<number | null>(due)
  const [isRefusing, setIsRefusing] = useState(false)
  // A paid order also counts in the stock that is still to be sent
  const accept = useDeliveryAction(acceptTransfer, onUpdated)
  const isShort = (amount ?? 0) < due

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[#4e5bd6] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">
        Cek transfer{isDeposit && ' DP'}, {formatDay(order.transfer_proof_at!)}
      </h3>
      <EvidencePhoto url={order.transfer_proof_url!} title="Bukti transfer" />
      {order.transfers.length > 0 && !isDeposit ? <TransferSummary order={order} /> : <BillRow label={isDeposit ? 'Tagihan DP' : 'Tagihan'} total={due} />}
      <LabeledField label="Uang yang masuk di rekening" hint="Cek di rekening Anda, bukan hanya di fotonya.">
        <RupiahInput label="Uang yang masuk di rekening" placeholder="0" value={amount} onChange={setAmount} />
      </LabeledField>
      {amount !== null && amount !== due && <TransferDifference amount={amount} due={due} remaining={remaining} isStarted={order.started_at !== null} />}
      <FormErrorMessage message={accept.isError ? getApiErrorMessage(accept.error, 'Gagal disimpan. Silakan coba lagi.') : null} />
      <div className="flex gap-3">
        <button type="button" onClick={() => setIsRefusing(true)} disabled={accept.isPending} className="h-11 min-w-0 flex-1 rounded-xl border border-[#f2c7ce] bg-white px-2 text-sm font-semibold text-[#d1293d] hover:bg-[#fdedef]">
          Bukti Tidak Sah
        </button>
        <PanelButton disabled={!amount || accept.isPending} onClick={() => amount && accept.mutate({ id: order.id, amount })}>
          {accept.isPending ? 'Menyimpan...' : isShort ? 'Tagih Sisanya' : isDeposit && (amount ?? 0) < remaining ? 'DP Sesuai' : 'Sudah Lunas'}
        </PanelButton>
      </div>
      {isRefusing && <ReasonDialog kind="transfer" order={order} onClose={() => setIsRefusing(false)} onDone={onUpdated} />}
    </section>
  )
}

const BillRow = ({ label, total }: { label: string; total: number }) => (
  <p className="flex justify-between gap-4 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] text-[#6a7789]">
    {label}
    <span className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(total)}</span>
  </p>
)
