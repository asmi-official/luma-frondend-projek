import { Package, Pencil, ShoppingBasket, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useDeleteInventoryBatch, useInventoryBatches, type InventoryBatch } from '../../api/inventoryBatch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatQuantity } from '../../utils/quantity'
import type { ActionMenuItem } from '../global/ActionMenu'
import ConfirmDeleteModal from '../global/ConfirmDeleteModal'
import EmptyState from '../global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'
import ResponsiveList from '../global/ResponsiveList'
import BatchCard from './BatchCard'
import BatchTableRow from './BatchTableRow'

const PAGE_SIZE = 10

type BatchListProps = {
  onEdit: (batch: InventoryBatch) => void
  /** Opens a new purchase of the same item, with its products filled in */
  onBuyAgain: (batch: InventoryBatch) => void
  onDeleted: (message: { title: string; description: string }) => void
}

/** Every purchase with what is left of it and the products that use it, in the order they are used */
export default function BatchList({ onEdit, onBuyAgain, onDeleted }: BatchListProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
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

  const getMenuItems = (batch: InventoryBatch): ActionMenuItem[] => [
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
  ]

  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data stok...</p>
  } else if (isError) {
    listMessage = <p className="py-10 text-center text-sm text-[#d1293d]">Data stok gagal dimuat. Silakan coba lagi.</p>
  } else if (batches.length === 0) {
    listMessage = (
      <EmptyState
        icon={<Package size={24} />}
        title={debouncedSearch ? 'Barang tidak ditemukan' : 'Belum ada stok masuk'}
        description={
          debouncedSearch
            ? 'Coba kata kunci lain.'
            : 'Catat belanjaan seperti beras atau susu, lalu hubungkan ke produk yang memakainya.'
        }
      />
    )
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

      <ResponsiveList
        message={listMessage}
        cards={batches.map((batch) => (
          <BatchCard key={batch.id} batch={batch} menuItems={getMenuItems(batch)} />
        ))}
      >
        <div className="flex min-w-[1020px] flex-col items-start">
          <div className="flex h-[41px] w-full items-center gap-4 border-b border-[#ebedf1] bg-[#fafafb] px-4 text-xs leading-[1.4] font-medium text-[#797c81]">
            <p className="w-[110px] shrink-0">Barang</p>
            <p className="w-[84px] shrink-0">Status</p>
            <p className="w-[100px] shrink-0 text-right">Sisa</p>
            <p className="w-[100px] shrink-0 text-right">Jumlah</p>
            <p className="min-w-0 flex-1">Dipakai Produk</p>
            <p className="w-[150px] shrink-0">Cabang</p>
            <p className="w-[100px] shrink-0">Tanggal Masuk</p>
            <p className="w-14 shrink-0 text-center">Aksi</p>
          </div>

          {batches.map((batch, index) => (
            <BatchTableRow
              key={batch.id}
              batch={batch}
              isAlternate={index % 2 === 1}
              menuItems={getMenuItems(batch)}
            />
          ))}
        </div>
      </ResponsiveList>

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
