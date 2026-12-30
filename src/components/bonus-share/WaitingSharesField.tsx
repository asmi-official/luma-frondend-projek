import CheckIcon from '../../icon/CheckIcon'
import type { WaitingShare } from '../../api/bonusShare'
import type { CustomerBalance } from '../../api/creditNote'
import { formatRupiahWithPrefix } from '../../utils/currency'
import FieldLabel from '../global/FieldLabel'
import MoneySummary from '../global/MoneySummary'
import WarningNote from '../global/WarningNote'
import { partAmount, partName } from './shareText'
import type { WaitingShares } from './useWaitingShares'

/** What is kept for the customer of an order that is being made or accepted */
export function WaitingSharesField({ waiting }: { waiting: WaitingShares }) {
  const { shares, balances, isPicked, toggle, discount, balance, subtotal, total, isTooMuch } = waiting
  if (shares.length === 0 && balances.length === 0) return null
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel>Disimpan untuk customer ini</FieldLabel>
      {shares.map((share) => (
        <ShareCard key={share.id} share={share} isPicked={isPicked(share.id)} onToggle={() => toggle(share.id)} />
      ))}
      {balances.map((row) => (
        <BalanceCard key={row.id} balance={row} isPicked={isPicked(row.id)} onToggle={() => toggle(row.id)} />
      ))}
      {isTooMuch && subtotal > 0 && <WarningNote title="Potongannya lebih besar dari pesanan ini">Hilangkan centang potongannya supaya tetap tersimpan untuk SO berikutnya.</WarningNote>}
      {(discount > 0 || balance > 0) && !isTooMuch && (
        <MoneySummary rows={[['Total pesanan', subtotal], ...(discount > 0 ? [['Potongan', -discount] as [string, number]] : []), ...(balance > 0 ? [['Saldo credit note', -balance] as [string, number]] : [])]} total={['Dibayar customer', total]} />
      )}
      {balance > 0 && total === 0 && <p className="text-[13px] leading-[1.5] text-[#6a7789]">Saldonya menutup semua tagihan, jadi pesanan ini langsung lunas. Sisa saldonya tetap tersimpan.</p>}
    </div>
  )
}

type ToggleCardProps = { isPicked: boolean; onToggle: () => void; title: string; note: string; amount: string }

function ToggleCard({ isPicked, onToggle, title, note, amount }: ToggleCardProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isPicked}
      onClick={onToggle}
      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[13px] leading-[1.5] hover:border-[#4e5bd6] ${isPicked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] bg-white'}`}
    >
      <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded ${isPicked ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'}`}>{isPicked && <CheckIcon size={13} />}</span>
      <span className="min-w-0 flex-1 break-words text-[#6a7789]">
        <span className="block text-sm font-semibold text-[#20242d]">{title}</span>
        {note}
      </span>
      <span className="shrink-0 text-sm font-semibold text-[#149042]">{amount}</span>
    </button>
  )
}

/** The customer's own money from an earlier credit note */
function BalanceCard({ balance, isPicked, onToggle }: { balance: CustomerBalance; isPicked: boolean; onToggle: () => void }) {
  const no = balance.note_no.split('/').pop()
  return <ToggleCard isPicked={isPicked} onToggle={onToggle} title="Saldo customer" note={`CN ${no}, ${balance.description}`} amount={`-${formatRupiahWithPrefix(balance.rest)}`} />
}

function ShareCard({ share, isPicked, onToggle }: { share: WaitingShare; isPicked: boolean; onToggle: () => void }) {
  return <ToggleCard isPicked={isPicked} onToggle={onToggle} title={partName(share)} note={`Bonus dari ${share.po_no}`} amount={share.quantity === null ? `-${partAmount(share)}` : partAmount(share)} />
}
