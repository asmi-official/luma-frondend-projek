import { Factory } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { SalesOrder } from '../../api/salesOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu } from '../../lib/menuAccess'
import { formatNumber } from '../../utils/currency'
import { formatPacked } from '../../utils/pack'
import PanelButton from '../global/PanelButton'
import StatusPill from '../global/StatusPill'
import { CreateProduction } from '../production/CreateProduction'
import { productionPath } from '../production/productionStatus'
import { sharedShortage } from './deliveryProgress'

type DeliveryProgressRowProps = { item: SalesOrder['items'][number]; shipped: number; returned: number; rest: number; name: string; /** Lines of one product share its stock, so only the last one shows it */ showsStock: boolean }

/** One product of a paid order: how much is on its way, and whether the rest is in stock or has to be produced */
export function DeliveryProgressRow({ item, shipped, returned, rest, name, showsStock }: DeliveryProgressRowProps) {
  const { product_id, product_name, unit, quantity, stock, made_to_order, outstanding, in_production } = item
  const { menus } = useAccess()
  const navigate = useNavigate()
  const [isProducing, setIsProducing] = useState(false)
  // Free materials from Inventory are not counted over all orders, only what this one still needs
  const { short, toProduce } = sharedShortage(product_id ? item : { ...item, outstanding: rest })
  const isShort = showsStock && short > 0

  return (
    <div className="flex flex-col gap-2 border-t border-[#f0f1f6] pt-3 text-[13px] leading-[1.5] first-of-type:border-t-0 first-of-type:pt-0">
      <div className="flex justify-between gap-3">
        <span className="min-w-0 font-medium break-words text-[#20242d]">{name}</span>
        <span className="shrink-0 text-[#6a7789]">
          {shipped > 0 ? formatPacked({ ...item, quantity: shipped }) : 0} dari {formatPacked(item)}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#ebedf1]">
        <div className="h-full bg-[#4e5bd6]" style={{ width: `${(shipped / quantity) * 100}%` }} />
      </div>
      {returned > 0 && (
        <p className="text-[#6a7789]">
          {formatPacked({ ...item, quantity: returned })} tidak dikirim, uangnya dikembalikan
        </p>
      )}
      {showsStock && stock !== null && (
        <div className="flex items-center justify-between gap-3 text-[#6a7789]">
          {made_to_order ? 'Bisa dibuat' : 'Stok'} {formatNumber(stock)} {unit}
          <StatusPill tone={isShort ? 'amber' : 'green'}>{isShort ? `Kurang ${formatNumber(short)}` : 'Siap Kirim'}</StatusPill>
        </div>
      )}
      {!product_id && stock === null && (
        <div className="flex">
          <StatusPill tone="gray">Tanpa stok</StatusPill>
        </div>
      )}
      {isShort && (outstanding > rest || in_production > 0) && (
        <p className="text-[#6a7789]">
          {outstanding > rest && `Semua pesanan lunas butuh ${formatNumber(outstanding)} ${unit}. `}
          {in_production > 0 && `${formatNumber(in_production)} ${unit} sedang diproduksi.`}
        </p>
      )}
      {isShort && toProduce > 0 && !made_to_order && product_id && canOpenMenu(menus, 'Produksi') && (
        <div className="flex">
          <PanelButton isOutlined icon={<Factory size={18} />} onClick={() => setIsProducing(true)}>
            Buat Produksi {formatNumber(toProduce)} {unit}
          </PanelButton>
        </div>
      )}
      {isProducing && product_id && (
        <CreateProduction initial={{ product: { id: product_id, name: product_name, unit }, quantity: toProduce }} onClose={() => setIsProducing(false)} onCreated={({ id }) => navigate(productionPath(id))} />
      )}
    </div>
  )
}
