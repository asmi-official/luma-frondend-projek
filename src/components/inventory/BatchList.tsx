import { Package, Pencil, ShoppingBasket, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeleteInventoryBatch, useInventoryBatches, type InventoryBatch } from '../../api/inventoryBatch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatQuantity } from '../../utils/quantity'
import ActionMenu from '../global/ActionMenu'
import ConfirmDeleteModal from '../global/ConfirmDeleteModal'
import EmptyState from '../global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'

const PAGE_SIZE = 10

type BatchListProps = {
  onEdit: (batch: InventoryBatch) => void
  /** Opens a new purchase of the same item, with its products filled in */
  onBuyAgain: (batch: InventoryBatch) => void
  onDeleted: (message: { title: string; description: string }) => void
}

/** Which batch of an item is used now, and which ones wait for it to run out */
function QueueBadge({ position }: { position: number | null }) {
  const [label, className] =
    position === null
      ? ['Habis', 'bg-[#f1f2f4] text-[#6a7789]']
      : position === 1
        ? ['Dipakai sekarang', 'bg-[#e7f4ec] text-[#149042]']
        : [`Antrean ke-${position}`, 'bg-[#fff5e5] text-[#b26c00]']
  return <span className={`w-fit rounded-full px-2 py-0.5 text-[11px] leading-[1.4] font-semibold ${className}`}>{label}</span>
}

/** Every purchase with what is left of it and the products that use it, in the order they are used */
export default function BatchList({ onEdit, onBuyAgain, onDeleted }: BatchListProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<InventoryBatch | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const deleteMutation = useDeleteInventoryBatch()

  const { data, isLoading, isError } = useInventoryBatches({
    search: debouncedSearch || undefined,
    page,
    limit: PAGE_SIZE,
  })
  const batches = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const totalItems = data?.meta.total ?? 0
  const rangeStart = batches.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1

  const handleDelete = () => {
    if (!toDelete) return
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        // The last row of a page is gone, and the page with it
        if (batches.length === 1) setPage(Math.max(1, currentPage - 1))
        onDeleted({ title: 'Stok masuk dihapus', description: `${toDelete.name} tidak lagi tercatat di inventory` })
      },
      onError: (error) => setDeleteError(getApiErrorMessage(error)),
      onSettled: () => setToDelete(null),
    })
  }

  return (
    <>
      <ListToolbar
        search={
          <ToolbarSearch
            value={search}
            onChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            placeholder="Cari nama barang..."
          />
        }
      />

      {deleteError && (
        <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{deleteError}</p>
      )}

      <div className="w-full rounded-xl border border-[#ebedf1] bg-white">
        {isLoading && <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data stok...</p>}
        {isError && <p className="py-10 text-center text-sm text-[#d1293d]">Data stok gagal dimuat. Silakan coba lagi.</p>}
        {!isLoading && !isError && batches.length === 0 && (
          <EmptyState
            icon={<Package size={24} />}
            title={debouncedSearch ? 'Barang tidak ditemukan' : 'Belum ada stok masuk'}
            description={
              debouncedSearch
                ? 'Coba kata kunci lain.'
                : 'Catat belanjaan seperti beras atau susu, lalu hubungkan ke produk yang memakainya.'
            }
          />
        )}

        {batches.map((batch) => (
          <div key={batch.id} className="flex items-start gap-3 border-b border-[#f0f1f5] px-4 py-3.5 last:border-b-0">
            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <div className="flex shrink-0 flex-col gap-0.5 leading-[1.4] sm:w-[200px]">
                <p className="text-sm font-medium break-words text-[#20242d]">{batch.name}</p>
                <p className="text-sm text-[#6a7789]">
                  Sisa{' '}
                  <span className="font-semibold text-[#4e5bd6]">
                    {formatQuantity(batch.remaining_stock)} {batch.unit?.value_param}
                  </span>{' '}
                  dari {formatQuantity(batch.stock)}
                </p>
                <p className="text-xs text-[#8f99a7]">
                  {new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {batch.company && ` · ${batch.company.company_name}`}
                </p>
                <QueueBadge position={batch.queue_position} />
              </div>

              <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                {batch.items.length === 0 && (
                  <p className="text-xs leading-[1.4] text-[#8f99a7]">Belum dihubungkan ke produk</p>
                )}
                {batch.items.map((item) => (
                  <span key={item.id} className="rounded-full bg-[#f6f7fe] px-2.5 py-1 text-xs leading-[1.4] text-[#4d5057]">
                    {item.product.name}{' '}
                    <span className="font-semibold text-[#3e49ab]">
                      {formatQuantity(item.quantity)} {item.unit?.value_param}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <ActionMenu
              isOpen={openMenuId === batch.id}
              onToggle={() => setOpenMenuId((current) => (current === batch.id ? null : batch.id))}
              ariaLabel={`Aksi untuk ${batch.name}`}
              items={[
                { label: 'Belanja Lagi', icon: <ShoppingBasket size={16} />, onClick: () => onBuyAgain(batch) },
                { label: 'Ubah', icon: <Pencil size={16} />, onClick: () => onEdit(batch) },
                {
                  label: 'Hapus',
                  icon: <Trash2 size={16} />,
                  destructive: true,
                  onClick: () => {
                    setDeleteError(null)
                    setToDelete(batch)
                  },
                },
              ].map((item) => ({
                ...item,
                onClick: () => {
                  setOpenMenuId(null)
                  item.onClick()
                },
              }))}
            />
          </div>
        ))}
      </div>

      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + batches.length - 1}
        totalItems={totalItems}
        itemLabel="stok masuk"
      />

      <ConfirmDeleteModal
        open={toDelete !== null}
        itemName={toDelete?.name ?? ''}
        entityLabel="stok masuk"
        description={
          <>
            <span className="font-medium">{toDelete?.name}</span> sebanyak{' '}
            {formatQuantity(toDelete?.stock ?? 0)} {toDelete?.unit?.value_param} beserta hubungannya ke produk akan dihapus.
          </>
        }
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
