import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { priceChoicesOptions, type PriceChoice } from '../../api/debitNote'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { AddButton } from '../claim/AddButton'
import { OptionCard } from '../claim/OptionCard'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import SearchableSelect from '../global/SearchableSelect'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'

const describe = ({ supplier_name, ordered_at }: PriceChoice) => `${supplier_name}, ${formatDay(ordered_at)}`

type PickOrderProps = { branchId: string; onClose: () => void; onPick: (orderId: string) => void; onAdd: () => void }

/** The purchase order with a wrong price. Those above the agreed price are found by Luma, any other can be searched */
export function PickOrder({ branchId, onClose, onPick, onAdd }: PickOrderProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isPending, isError } = useQuery(priceChoicesOptions({ company_id: branchId }))
  const others = useQuery(priceChoicesOptions({ company_id: branchId, search: keyword || undefined }))
  const dearer = (data ?? []).filter(({ difference }) => difference > 0)

  return (
    <DrawerPanel open onClose={onClose} title="Salah Harga">
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        {dearer.length > 0 && <h3 className="text-sm font-semibold text-[#20242d]">PO yang harganya beda</h3>}
        {dearer.map((order) => (
          <OptionCard key={order.id} title={order.po_no} description={describe(order)} pill={<StatusPill tone="amber">Selisih {formatRupiahWithPrefix(order.difference)}</StatusPill>} onClick={() => onPick(order.id)} />
        ))}
        {dearer.length === 0 && (
          <p className={`py-4 text-center text-sm leading-[1.5] ${isError ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>
            {isPending ? 'Mencari PO yang harganya beda...' : isError ? 'PO gagal dimuat. Silakan coba lagi.' : 'Tidak ada PO yang lebih mahal dari kesepakatan.'}
          </p>
        )}
        <SearchableSelect
          value=""
          onChange={(id) => id && onPick(id)}
          options={(others.data ?? []).map((order) => ({ value: order.id, label: `${order.po_no}, ${describe(order)}` }))}
          onSearchChange={setSearch}
          loading={others.isFetching}
          placeholder="Pilih PO lain"
          noOptionsText="Tidak ada. Hanya PO yang barangnya sudah diterima dan belum ditagih"
          sx={dialogInputSx}
        />
        <AddButton label="Catat Harga Sepakat" onClick={onAdd} />
        <InfoNote title="Belum ada harga sepakat?">PO-nya tetap bisa ditagih, tapi foto atau PDF buktinya wajib.</InfoNote>
      </div>
    </DrawerPanel>
  )
}
