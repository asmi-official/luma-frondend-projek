import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { tradePromoDetailOptions, tradePromosOptions, type TradePromoDetail } from '../../api/tradePromo'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import DrawerPanel from '../global/DrawerPanel'
import { ToolbarSearch } from '../global/ListToolbar'
import { claimableUsages, formatBenefit, sumClaims } from '../trade-promo/promoText'

/** More are found by searching */
const LIMIT = 30

type PickPromoProps = { branchId: string | null; onClose: () => void; onPicked: (promo: TradePromoDetail) => void }

/** The promo a new claim is about. A promo that ended can still be claimed, so those are listed too */
export function PickPromo({ branchId, onClose, onPicked }: PickPromoProps) {
  const [search, setSearch] = useState('')
  const [pickedId, setPickedId] = useState<string | null>(null)
  const keyword = useDebouncedValue(search.trim())
  const { data, isPending, isError } = useQuery(tradePromosOptions({ search: keyword || undefined, company_id: branchId ?? undefined, page: 1, limit: LIMIT }))
  const promos = (data?.data ?? []).filter(({ funded_by, approved_at, used }) => funded_by === 'supplier' && approved_at && used.orders > 0)

  return (
    <DrawerPanel open onClose={onClose} title="Klaim promo yang mana?" description="Hanya promo supplier yang sudah dipakai di Sales Order.">
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari nama, nomor, atau supplier..." />
        {promos.map((promo) => (
          <button key={promo.id} type="button" onClick={() => setPickedId(promo.id)} className={`flex flex-col gap-0.5 rounded-xl border px-4 py-3 text-left text-[13px] leading-[1.5] ${promo.id === pickedId ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] hover:border-[#4e5bd6]'}`}>
            <span className="text-sm font-semibold break-words text-[#20242d]">{promo.name}</span>
            <span className="text-[#6a7789]">{promo.supplier_name}, {promo.promo_no}</span>
            <span className="text-[#6a7789]">Dipakai di {promo.used.orders} SO, {formatBenefit(promo, promo.used.spent)}</span>
          </button>
        ))}
        {promos.length === 0 && (
          <p className={`py-10 text-center text-sm ${isError ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>
            {isPending ? 'Memuat promo...' : isError ? 'Promo gagal dimuat. Silakan coba lagi.' : 'Belum ada promo supplier yang dipakai di Sales Order.'}
          </p>
        )}
        {pickedId && <Claimable key={pickedId} promoId={pickedId} onPicked={onPicked} />}
      </div>
    </DrawerPanel>
  )
}

/** What can be claimed is only known with the orders of the promo */
function Claimable({ promoId, onPicked }: { promoId: string; onPicked: (promo: TradePromoDetail) => void }) {
  const { data: promo, isError } = useQuery(tradePromoDetailOptions(promoId))
  const usages = promo ? claimableUsages(promo) : []
  if (!promo) return <p className="text-center text-[13px] text-[#6a7789]">{isError ? 'Promo gagal dimuat. Silakan coba lagi.' : 'Menghitung yang bisa diklaim...'}</p>
  if (usages.length === 0) return <p className="text-center text-[13px] leading-[1.5] text-[#8a5a3c]">Belum ada yang bisa diklaim. SO bisa diklaim setelah semua barangnya diterima customer, dan sebelum batas klaimnya lewat.</p>
  return (
    <button type="button" onClick={() => onPicked(promo)} className="sticky bottom-0 h-11 shrink-0 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0]">
      Klaim {formatBenefit(promo, sumClaims(promo, usages))} dari {usages.length} SO
    </button>
  )
}
