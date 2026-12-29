import type { Supplier } from '../../../api/supplier'
import StatusBadge from '../category/StatusBadge'
import type { ActionMenuItem } from '../../global/ActionMenu'
import RecordCard from '../../global/RecordCard'
import RowActionMenu from '../../global/RowActionMenu'

type SupplierRowProps = {
  supplier: Supplier
  menuItems: ActionMenuItem[]
  onEdit: () => void
}

function BankAccount({ supplier }: { supplier: Supplier }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="font-medium break-words text-[#20242d]">
        {supplier.bank_name} {supplier.bank_account_no}
      </span>
      <span className="text-xs font-normal break-words text-[#6a7789]">a.n. {supplier.bank_account_name}</span>
    </span>
  )
}

export function SupplierCard({ supplier, menuItems, onEdit }: SupplierRowProps) {
  return (
    <RecordCard
      title={supplier.name}
      subtitle={`${supplier.contact_name} · ${supplier.phone}`}
      badges={<StatusBadge active={supplier.active} />}
      fields={[
        { label: 'Email', value: supplier.email ?? '-', isWide: true },
        { label: 'Rekening', value: <BankAccount supplier={supplier} />, isWide: true },
        { label: 'Alamat', value: supplier.address, isWide: true },
      ]}
      menu={<RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${supplier.name}`} />}
      onView={onEdit}
    />
  )
}

export function SupplierTableHeader() {
  return (
    <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs leading-[1.4] font-medium whitespace-nowrap text-[#797c81]">
      <p className="min-w-0 flex-[1.2]">Nama Supplier</p>
      <p className="min-w-0 flex-1">Penanggung Jawab</p>
      <p className="min-w-0 flex-1">Rekening</p>
      <p className="min-w-0 flex-[1.4]">Alamat</p>
      <p className="w-[90px] shrink-0">Status</p>
      <p className="w-10 shrink-0 text-center">Aksi</p>
    </div>
  )
}

export function SupplierTableRow({ supplier, menuItems, onEdit, isAlternate }: SupplierRowProps & { isAlternate: boolean }) {
  return (
    <div className={`flex min-h-16 w-full items-center gap-4 px-4 py-2 text-sm leading-[1.4] text-[#6a7789] ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <button type="button" onClick={onEdit} className="min-w-0 flex-[1.2] text-left font-medium break-words text-[#20242d] hover:text-[#4e5bd6]">
        {supplier.name}
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-medium break-words text-[#20242d]">{supplier.contact_name}</p>
        <p className="text-xs">{supplier.phone}</p>
        {supplier.email && <p className="text-xs break-words">{supplier.email}</p>}
      </div>
      <div className="min-w-0 flex-1">
        <BankAccount supplier={supplier} />
      </div>
      <p className="line-clamp-2 min-w-0 flex-[1.4]" title={supplier.address}>
        {supplier.address}
      </p>
      <div className="flex w-[90px] shrink-0">
        <StatusBadge active={supplier.active} />
      </div>
      <div className="flex w-10 shrink-0 items-center justify-center">
        <RowActionMenu items={menuItems} ariaLabel={`Aksi untuk ${supplier.name}`} />
      </div>
    </div>
  )
}
