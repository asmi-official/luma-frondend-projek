import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { debtCustomersOptions, type DebtCustomer } from '../../api/debt'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DrawerPanel from '../global/DrawerPanel'
import { ToolbarSearch } from '../global/ListToolbar'

/** The last ones that ordered are on top, and the rest is found by searching */
const LIMIT = 20

/** Every customer, also those who owe nothing yet, so the Owner can give them a limit */
export function CustomerPicker({ onPick, onClose }: { onPick: (customer: DebtCustomer) => void; onClose: () => void }) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isLoading, isError } = useQuery(debtCustomersOptions({ search: keyword || undefined, page: 1, limit: LIMIT }))
  const customers = data?.data ?? []

  let message: string | null = null
  if (isLoading) message = 'Memuat customer...'
  else if (isError) message = 'Customer gagal dimuat. Silakan coba lagi.'
  else if (customers.length === 0) message = keyword ? 'Tidak ada customer yang cocok' : 'Belum ada customer. Yang pernah memesan lewat Sales Order muncul di sini.'

  return (
    <DrawerPanel open onClose={onClose} title="Batas Hutang Customer" description="Pilih customer untuk melihat atau mengatur batas hutangnya." width={520}>
      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
        <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari nama atau nomor WhatsApp..." />
        {message && <p className="py-10 text-center text-sm leading-[1.5] text-[#6a7789]">{message}</p>}
        <ul className="flex flex-col gap-3">
          {customers.map((customer) => (
            <li key={customer.phone}>
              <button type="button" onClick={() => onPick(customer)} className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] p-4 text-left text-[13px] leading-[1.5] text-[#6a7789] hover:border-[#4e5bd6]">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 break-words">
                  <span className="text-sm font-semibold text-[#20242d]">{customer.name}</span>
                  <span>{customer.phone}</span>
                  <span>{customer.credit_limit > 0 ? `Batas ${formatRupiahWithPrefix(customer.credit_limit)}, terpakai ${formatRupiahWithPrefix(customer.used)}` : 'Tidak boleh berhutang'}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-[#8f99a7]" />
              </button>
            </li>
          ))}
        </ul>
        {(data?.meta.total ?? 0) > LIMIT && <p className="text-center text-xs text-[#8f99a7]">Menampilkan {LIMIT} customer terakhir. Cari untuk menemukan yang lain.</p>}
      </div>
    </DrawerPanel>
  )
}
