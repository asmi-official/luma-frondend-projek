import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useState } from 'react'
import { creditChoicesOptions, type CreditChoice, type CreditType } from '../../api/creditNote'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import { OptionCard } from '../claim/OptionCard'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import PanelButton from '../global/PanelButton'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { CREDIT_REASONS, shortNo } from './creditNoteText'

const LIMIT = 20

const describeGoods = ({ items, created_at }: CreditChoice) => `${items.map((item) => `${formatQuantity(item.quantity)} ${item.unit} ${item.name}`).join(', ')}, ${formatDay(created_at)}`

type PickSalesOrderProps = { branchId: string; type: CreditType; onPick: (order: CreditChoice) => void; onClose: () => void }

/** A Sales Order whose invoice the customer agreed to, paid or not */
export function PickSalesOrder({ branchId, type, onPick, onClose }: PickSalesOrderProps) {
  const [search, setSearch] = useState('')
  const keyword = useDebouncedValue(search.trim())
  const { data, isPending, isError } = useQuery(creditChoicesOptions({ company_id: branchId, search: keyword || undefined, page: 1, limit: LIMIT }))
  const orders = data?.data ?? []
  return (
    <DrawerPanel open onClose={onClose} title={CREDIT_REASONS[type].title} footer={<PanelButton isOutlined onClick={onClose}>Batal</PanelButton>}>
      <div className="flex flex-col gap-3 px-4 py-5 sm:px-6">
        <TextField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari customer atau nomor SO..."
          fullWidth
          sx={dialogInputSx}
          slotProps={{ input: { startAdornment: <Search size={16} className="mr-2 text-[#8f99a7]" /> }, htmlInput: { 'aria-label': 'Cari Sales Order' } }}
        />
        {orders.map((order) => (
          <OptionCard
            key={order.id}
            title={`${shortNo(order.so_no)}, ${order.buyer_name}`}
            description={describeGoods(order)}
            pill={order.remaining > 0 ? <StatusPill tone="amber">Sisa tagihan {formatRupiahWithPrefix(order.remaining)}</StatusPill> : <StatusPill tone="green">Lunas</StatusPill>}
            onClick={() => onPick(order)}
          />
        ))}
        {orders.length === 0 && <p className={`py-4 text-center text-sm ${isError ? 'text-[#d1293d]' : 'text-[#6a7789]'}`}>{isPending ? 'Memuat Sales Order...' : isError ? 'Sales Order gagal dimuat. Silakan coba lagi.' : 'Tidak ada Sales Order yang cocok'}</p>}
        <InfoNote title="Yang muncul di sini">SO yang sudah disetujui customer, baik sudah lunas maupun belum. SO yang batal tidak muncul.</InfoNote>
      </div>
    </DrawerPanel>
  )
}
