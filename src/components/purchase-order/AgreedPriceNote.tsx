import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import type { AgreedPrice } from '../../api/supplierAgreement'
import { formatMoney } from '../../utils/currency'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import WarningNote from '../global/WarningNote'
import { agreedLinePrice } from './agreedPrice'
import { boughtUnit, type OrderLine } from './purchaseOrderForm'

/** Whether the price is what the supplier agreed to. A lower one is fine, a higher one can still be used */
export function AgreedPriceNote({ line, agreed, onUse }: { line: OrderLine; agreed: AgreedPrice; onUse: (price: number) => void }) {
  const [keptPrice, setKeptPrice] = useState<number | null>(null)
  const price = agreedLinePrice(line, agreed)
  const difference = (line.price ?? 0) - price
  if (line.price === null || difference < 0) return null
  if (difference === 0) {
    return (
      <p className="flex items-center gap-1.5 text-[#149042]">
        <CircleCheck size={16} className="shrink-0" />
        Sesuai kesepakatan
      </p>
    )
  }
  if (keptPrice === line.price) return <p className="text-[#b5650a]">{formatMoney(difference)} lebih mahal dari kesepakatan. Bisa ditagih sesudah barangnya datang.</p>
  return (
    <>
      <WarningNote title={`Lebih mahal ${formatMoney(difference)} per ${boughtUnit(line)}.`}>Di kesepakatan, harganya {formatMoney(price)}.</WarningNote>
      <div className="flex gap-2.5">
        <PanelButton isOutlined onClick={() => setKeptPrice(line.price)}>Tetap {formatMoney(line.price)}</PanelButton>
        <PanelButton onClick={() => onUse(price)}>Pakai {formatMoney(price)}</PanelButton>
      </div>
      <InfoNote title="Kalau tetap dipakai">PO tetap bisa dikirim. Selisihnya ditandai, dan bisa ditagih dengan debit note sesudah barangnya datang.</InfoNote>
    </>
  )
}
