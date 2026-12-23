import type { Inventory } from '../../api/inventory'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import { Eye, Pencil } from 'lucide-react'
import ActionMenu, { type ActionMenuItem } from '../global/ActionMenu'
import { formatAdjustedQuantity, isSubtraction } from '../../pages/inventory/types'
import { formatLastUpdated } from '../../utils/relativeTime'
import InventoryStatusBadge from './InventoryStatusBadge'

type InventoryTableRowProps = {
  inventory: Inventory
  isAlternate: boolean
  isMenuOpen: boolean
  onToggleMenu: () => void
  onViewDetail: () => void
  /** Opens the adjustment form; only offered for Draft, since the API rejects changes to Selesai */
  onEdit: () => void
}

export default function InventoryTableRow({
  inventory,
  isAlternate,
  isMenuOpen,
  onToggleMenu,
  onViewDetail,
  onEdit,
}: InventoryTableRowProps) {
  const subtraction = isSubtraction(inventory)
  const menuItems: ActionMenuItem[] = [
    { label: 'Lihat Detail', icon: <Eye size={16} />, onClick: onViewDetail },
    ...(inventory.status_document === 'Draft'
      ? [{ label: 'Ubah', icon: <Pencil size={16} />, onClick: onEdit }]
      : []),
  ]

  return (
    <div className={`flex w-full items-center gap-4 px-4 ${isAlternate ? 'bg-[#fafafb]' : 'bg-white'}`}>
      <button
        type="button"
        onClick={onViewDetail}
        className="flex min-w-0 flex-1 flex-col items-start py-3 text-left leading-[1.4]"
      >
        <span className="max-w-full truncate text-sm font-medium text-[#20242d] hover:text-[#4e5bd6]">
          {inventory.product?.name ?? '-'}
        </span>
        <span className="max-w-full truncate text-xs text-[#8f99a7]">{inventory.product?.sku ?? '-'}</span>
      </button>

      <div className="flex w-[150px] shrink-0 items-center gap-1.5">
        <p className="truncate text-sm leading-[1.4] text-[#20242d]">{inventory.company?.company_name ?? '-'}</p>
        {inventory.company && !inventory.company.company_cabang && <HeadOfficeBadge />}
      </div>

      <p className="w-[110px] shrink-0 truncate text-sm leading-[1.4] text-[#6a7789]">
        {inventory.type_of_adjustment}
      </p>

      <p
        className={`w-24 shrink-0 text-right text-sm leading-[1.4] font-semibold whitespace-nowrap ${
          subtraction ? 'text-[#d1293d]' : 'text-[#149042]'
        }`}
      >
        {formatAdjustedQuantity(inventory)}
      </p>

      <p className="w-[140px] shrink-0 truncate text-sm leading-[1.4] text-[#6a7789]" title={inventory.reason}>
        {inventory.reason}
      </p>

      <div className="flex w-[96px] shrink-0 items-center">
        <InventoryStatusBadge status={inventory.status_document} />
      </div>

      <p className="w-[170px] shrink-0 truncate text-sm leading-[1.4] text-[#6a7789]" title={inventory.created_by}>
        {inventory.created_by}
      </p>

      <p className="w-[132px] shrink-0 text-sm leading-[1.4] whitespace-nowrap text-[#8f99a7]">
        {formatLastUpdated(inventory.updated_at)}
      </p>

      <div className="flex w-14 shrink-0 items-center justify-center">
        <ActionMenu
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={menuItems}
          ariaLabel={`Aksi untuk penyesuaian ${inventory.product?.name ?? ''}`}
        />
      </div>
    </div>
  )
}
