import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { returnableDeliveriesOptions, type ReturnableDelivery } from '../../api/returnOrder'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatNumber } from '../../utils/currency'
import DrawerPanel from '../global/DrawerPanel'
import { ToolbarSearch } from '../global/ListToolbar'
import { formatDay } from '../toko/orderStatus'

/** The newest are on top and the rest is found by searching */
const LIMIT = 20

type DeliveryPickerProps = { companyId?: string; onPick: (delivery: ReturnableDelivery) => void; onClose: () => void }

/** A return always starts from the delivery the damaged goods came with */
export function DeliveryPicker({ companyId, onPick, onClose }: DeliveryPickerProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError } = useQuery(returnableDeliveriesOptions({ search: keyword || undefined, company_id: companyId, page: 1, limit: LIMIT }))
  const deliveries = data?.data ?? []

  let message: string | null = null
  if (isLoading) message = 'Memuat DO...'
  else if (isError) message = 'DO gagal dimuat. Silakan coba lagi.'
  else if (deliveries.length === 0) message = keyword ? 'Tidak ada DO yang cocok' : 'Belum ada DO yang sudah diterima customer. Return dibuat dari DO yang sudah selesai.'

  return (
    <DrawerPanel open onClose={onClose} title="Buat Return" description="Pilih DO yang barangnya rusak." width={520}>
      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
        <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari nomor DO, SO, atau customer..." />
        {message && <p className="py-10 text-center text-sm leading-[1.5] text-[#6a7789]">{message}</p>}
        <ul className="flex flex-col gap-3">
          {deliveries.map((delivery) => (
            <li key={delivery.id}>
              <button type="button" onClick={() => onPick(delivery)} className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] p-4 text-left text-[13px] leading-[1.5] hover:border-[#4e5bd6]">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 break-words text-[#6a7789]">
                  <span className="text-sm font-semibold break-all text-[#20242d]">{delivery.do_no}</span>
                  <span className="text-[#20242d]">{delivery.buyer_name}</span>
                  <span>{delivery.items.filter(({ rest }) => rest > 0).map(({ product_name, rest, unit }) => `${product_name} ${formatNumber(rest)} ${unit}`).join(', ')}</span>
                  <span>Diterima {formatDay(delivery.received_at)}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-[#8f99a7]" />
              </button>
            </li>
          ))}
        </ul>
        {(data?.meta.total ?? 0) > LIMIT && <p className="text-center text-xs text-[#8f99a7]">Menampilkan {LIMIT} DO terakhir. Cari untuk menemukan yang lain.</p>}
      </div>
    </DrawerPanel>
  )
}
