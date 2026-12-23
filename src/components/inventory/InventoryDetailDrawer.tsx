import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import { CircleCheck, Minus, Package, Pencil, Plus, Store, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useInventories, useInventoryDetail, useUpdateInventory, type Inventory } from '../../api/inventory'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatAdjustedQuantity, getInventoryItem, isSubtraction } from '../../pages/inventory/types'
import { formatQuantity } from '../../utils/quantity'
import { formatLastUpdated } from '../../utils/relativeTime'
import CustomConfirmModal from '../global/CustomConfirmModal'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import InventoryStatusBadge from './InventoryStatusBadge'

type DetailTab = 'overview' | 'history'

const TABS: { value: DetailTab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'history', label: 'Riwayat Stok' },
]

const HISTORY_LIMIT = 20

function formatDateTime(isoDateTime: string) {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDateTime))
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-full items-start gap-4">
      <p className="w-32 shrink-0 text-[#6a7789]">{label}</p>
      <p className="min-w-0 flex-1 font-medium break-words text-[#20242d]">{value}</p>
    </div>
  )
}

/** Other documents for the same product or ingredient at the same branch */
function StockHistory({ inventory, onSelect }: { inventory: Inventory; onSelect: (id: string) => void }) {
  const { data, isLoading, isError } = useInventories({
    filter: [
      inventory.ingredient_id
        ? { key: 'ingredient_id', operator: 'equal', value: inventory.ingredient_id }
        : { key: 'product_id', operator: 'equal', value: inventory.product_id ?? '' },
      { key: 'company_id', operator: 'equal', value: inventory.company_id },
    ],
    sort: 'created_at',
    order: 'desc',
    limit: HISTORY_LIMIT,
  })
  const history = data?.data ?? []

  if (isLoading) return <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat riwayat stok...</p>
  if (isError) return <p className="w-full py-10 text-center text-sm text-[#d1293d]">Riwayat stok gagal dimuat.</p>
  if (history.length === 0) return <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Belum ada riwayat stok</p>

  return (
    <div className="flex w-full flex-col">
      {history.map((item) => {
        const subtraction = isSubtraction(item)
        const isCurrent = item.id === inventory.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`flex w-full items-center gap-3 border-b border-[#f0f1f5] px-2 py-3 text-left last:border-b-0 hover:bg-[#f7f8fc] ${
              isCurrent ? 'bg-[#f6f7fe]' : ''
            }`}
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                subtraction ? 'bg-[#fdedef] text-[#d1293d]' : 'bg-[#e7f4ec] text-[#149042]'
              }`}
            >
              {subtraction ? <Minus size={16} /> : <Plus size={16} />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col leading-[1.4]">
              <p className="truncate text-sm font-medium text-[#20242d]">{item.reason}</p>
              <p className="truncate text-xs text-[#8f99a7]">{formatDateTime(item.created_at)}</p>
            </div>
            <p
              className={`shrink-0 text-sm font-semibold whitespace-nowrap ${
                subtraction ? 'text-[#d1293d]' : 'text-[#149042]'
              }`}
            >
              {formatAdjustedQuantity(item)}
            </p>
            <InventoryStatusBadge status={item.status_document} />
          </button>
        )
      })}
    </div>
  )
}

type InventoryDetailDrawerProps = {
  inventoryId: string | null
  onClose: () => void
  onSelect: (id: string) => void
  /** Opens the adjustment form for this Draft */
  onEdit: (inventory: Inventory) => void
  /** Opens a new adjustment for the same branch and item */
  onAdjustAgain: (inventory: Inventory) => void
  onFinalized: (message: { title: string; description: string }) => void
}

export default function InventoryDetailDrawer({
  inventoryId,
  onClose,
  onSelect,
  onEdit,
  onAdjustAgain,
  onFinalized,
}: InventoryDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')
  const [isConfirmingFinalize, setIsConfirmingFinalize] = useState(false)
  const [finalizeError, setFinalizeError] = useState<string | null>(null)
  const { data, isLoading, isError } = useInventoryDetail(inventoryId)
  const updateMutation = useUpdateInventory()
  const inventory = data?.data ?? null
  const item = inventory && getInventoryItem(inventory)

  // Every newly opened document starts on the Overview tab
  useEffect(() => {
    if (!inventoryId) return
    setActiveTab('overview')
    setFinalizeError(null)
  }, [inventoryId])

  const handleFinalize = () => {
    if (!inventory) return
    updateMutation.mutate(
      { id: inventory.id, status_document: 'Selesai' },
      {
        onSuccess: () => {
          setIsConfirmingFinalize(false)
          onFinalized({
            title: 'Penyesuaian stok diselesaikan',
            description: `Dokumen penyesuaian ${item?.name ?? ''} sudah final dan stoknya sudah berubah`,
          })
        },
        onError: (error) => {
          setIsConfirmingFinalize(false)
          setFinalizeError(getApiErrorMessage(error, 'Dokumen gagal diselesaikan. Silakan coba lagi.'))
        },
      },
    )
  }

  const subtraction = inventory ? isSubtraction(inventory) : false
  const isDraft = inventory?.status_document === 'Draft'

  return (
    <Drawer
      anchor="right"
      open={inventoryId !== null}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: {
          sx: {
            width: '720px',
            maxWidth: '100vw',
            boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)',
          },
        },
      }}
    >
      <div className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center justify-between border-b border-[#ebedf1] px-6 py-5">
          <p className="text-base leading-[1.4] font-semibold text-[#20242d]">Detail Inventory</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail inventory"
            className="flex size-6 items-center justify-center text-[#6a7789]"
          >
            <X size={24} strokeWidth={2} />
          </button>
        </div>

        {isLoading && <p className="w-full py-16 text-center text-sm text-[#8f99a7]">Memuat detail inventory...</p>}
        {isError && (
          <p className="w-full py-16 text-center text-sm text-[#d1293d]">Detail inventory gagal dimuat. Silakan coba lagi.</p>
        )}

        {inventory && (
          <>
            <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-6 overflow-y-auto p-6 [&>*]:shrink-0">
              <div className="flex w-full items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#edeffb] opacity-80">
                  <Package size={28} strokeWidth={1} absoluteStrokeWidth className="text-[#4e5bd6]" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                  <p className="max-w-full truncate text-lg leading-[1.4] font-semibold text-[#20242d]">
                    {item?.name}
                  </p>
                  <div className="flex items-center gap-2 text-sm leading-[1.4] whitespace-nowrap text-[#a6a7ab]">
                    <span>{item?.code}</span>
                    <span className="size-[5px] shrink-0 rounded-full bg-[#e9e9ea]" />
                    <Store size={14} strokeWidth={1} absoluteStrokeWidth className="shrink-0" />
                    <span>{inventory.company?.company_name ?? '-'}</span>
                    {inventory.company && !inventory.company.company_cabang && <HeadOfficeBadge />}
                  </div>
                </div>

                <InventoryStatusBadge status={inventory.status_document} />
              </div>

              <div className="flex w-full flex-col items-start">
                <div role="tablist" className="flex items-start gap-6">
                  {TABS.map((tab) => {
                    const isActive = tab.value === activeTab
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.value)}
                        className="flex flex-col items-start gap-2.5"
                      >
                        <span
                          className={`text-sm leading-[1.4] whitespace-nowrap ${
                            isActive ? 'font-semibold text-[#4e5bd6]' : 'font-medium text-[#6a7789]'
                          }`}
                        >
                          {tab.label}
                        </span>
                        <span className={`h-0.5 w-full ${isActive ? 'bg-[#4e5bd6]' : 'bg-transparent'}`} />
                      </button>
                    )
                  })}
                </div>
                <div className="h-px w-full bg-[#ebedf1]" />
              </div>

              {activeTab === 'overview' ? (
                <>
                  {finalizeError && (
                    <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
                      {finalizeError}
                    </p>
                  )}

                  <div className="flex w-full flex-col items-start gap-3 rounded-xl border border-[#dcdef7] bg-[#f6f7fe] p-5">
                    <p className="text-sm leading-[1.4] font-medium text-[#6a7789]">Jumlah Penyesuaian</p>
                    <p
                      className={`text-[28px] leading-[1.2] font-semibold whitespace-nowrap ${
                        subtraction ? 'text-[#d1293d]' : 'text-[#149042]'
                      }`}
                    >
                      {formatAdjustedQuantity(inventory)}
                    </p>
                    <div className="flex items-center gap-1.5 text-[#6a7789]">
                      <CircleCheck size={16} strokeWidth={1} absoluteStrokeWidth className="shrink-0" />
                      <p className="text-xs leading-[1.4] font-medium">
                        {inventory.type_of_adjustment} · stok saat ini{' '}
                        {formatQuantity(item?.stock ?? 0)} {item?.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full flex-col items-start gap-4 text-sm leading-[1.4]">
                    <p className="font-semibold text-[#20242d]">Informasi Penyesuaian</p>
                    <div className="flex w-full flex-col items-start gap-3">
                      <InfoRow label={inventory.ingredient ? 'Jenis Barang' : 'SKU'} value={item?.code ?? '-'} />
                      <InfoRow label="Cabang" value={inventory.company?.company_name ?? '-'} />
                      <InfoRow label="Jenis" value={inventory.type_of_adjustment} />
                      <InfoRow label="Alasan" value={inventory.reason} />
                      <InfoRow label="Catatan" value={inventory.notes || '-'} />
                      <InfoRow label="Dibuat oleh" value={inventory.created_by} />
                      <InfoRow label="Diperbaharui" value={formatLastUpdated(inventory.updated_at)} />
                    </div>
                  </div>
                </>
              ) : (
                <StockHistory inventory={inventory} onSelect={onSelect} />
              )}
            </div>

            <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#ebedf1] px-6 py-4">
              {isDraft ? (
                <>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => onEdit(inventory)}
                    startIcon={<Pencil size={16} />}
                    sx={{
                      height: '40px',
                      px: '16px',
                      textTransform: 'none',
                      borderRadius: '8px',
                      borderColor: '#4e5bd6',
                      color: '#4e5bd6',
                      fontWeight: 600,
                      '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
                    }}
                  >
                    Ubah
                  </Button>
                  <Button
                    type="button"
                    variant="contained"
                    onClick={() => setIsConfirmingFinalize(true)}
                    startIcon={<CircleCheck size={16} />}
                    sx={{
                      height: '40px',
                      px: '16px',
                      bgcolor: '#4e5bd6',
                      color: '#fdfeff',
                      textTransform: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      boxShadow: 'none',
                      '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
                    }}
                  >
                    Selesaikan
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="contained"
                  onClick={() => onAdjustAgain(inventory)}
                  startIcon={<Plus size={18} strokeWidth={1} absoluteStrokeWidth />}
                  sx={{
                    height: '40px',
                    px: '16px',
                    bgcolor: '#4e5bd6',
                    color: '#fdfeff',
                    textTransform: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    boxShadow: 'none',
                    '& .MuiButton-startIcon': { mr: '4px', ml: 0 },
                    '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
                  }}
                >
                  Penyesuaian Stok
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      <CustomConfirmModal
        open={isConfirmingFinalize}
        title="Selesaikan penyesuaian stok?"
        description={
          <>
            Dokumen penyesuaian <span className="font-medium">{item?.name}</span> akan berstatus
            Selesai, stoknya langsung berubah, dan dokumennya tidak dapat diubah lagi.
          </>
        }
        icon={<CircleCheck size={22} />}
        iconBgClassName="bg-[#e7f4ec] text-[#149042]"
        confirmText="Ya, Selesaikan"
        confirmButtonClassName="bg-[#4e5bd6] hover:bg-[#3f4bc0] text-[#fdfeff]"
        isLoading={updateMutation.isPending}
        onConfirm={handleFinalize}
        onCancel={() => setIsConfirmingFinalize(false)}
      />
    </Drawer>
  )
}
