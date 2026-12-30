import { Package } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDeleteInventoryBatch, inventoryBatchesOptions, type InventoryBatch } from '../../api/inventoryBatch'
import { useActiveBranch, useBranchPage } from '../../hooks/useActiveBranch'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatQuantity } from '../../utils/quantity'
import BranchFilter from '../global/BranchFilter'
import ConfirmDeleteModal from '../global/ConfirmDeleteModal'
import EmptyState from '../global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'
import BatchDetailDrawer from './BatchDetailDrawer'
import BatchTableRow from './BatchTableRow'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'


type BatchListProps = {
  onEdit: (batch: InventoryBatch) => void
  /** Opens a new purchase of the same item, with its products filled in */
  onBuyAgain: (batch: InventoryBatch) => void
  onDeleted: (message: { title: string; description: string }) => void
}

/** Every purchase with what is left of it and the products that use it, in the order they are used */
export default function BatchList({ onEdit, onBuyAgain, onDeleted }: BatchListProps) {
  const pageSize = usePageSize()
  // Set by the link from a product whose material has no price yet
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('cari') ?? '')
  const { branches, branchId } = useActiveBranch()
  const [page, setPage] = useBranchPage(branchId)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [detail, setDetail] = useState<InventoryBatch | null>(null)
  const [toDelete, setToDelete] = useState<InventoryBatch | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const deleteMutation = useDeleteInventoryBatch()

  const { data, isLoading, isError, more } = usePagedQuery((page) => inventoryBatchesOptions({
    search: debouncedSearch || undefined,
    filter: branchId ? [{ key: 'company_id', operator: 'equal', value: branchId }] : [],
    page,
    limit: pageSize,
  }), page)
  const batches = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const totalItems = data?.meta.total ?? 0
  const rangeStart = batches.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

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
      >
        {branches.length > 1 && <BranchFilter />}
      </ListToolbar>

      {deleteError && (
        <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{deleteError}</p>
      )}

      <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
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
              isMenuOpen={openMenuId === batch.id}
              onToggleMenu={() => setOpenMenuId((current) => (current === batch.id ? null : batch.id))}
              onOpenDetail={() => {
                setOpenMenuId(null)
                setDetail(batch)
              }}
              onBuyAgain={() => {
                setOpenMenuId(null)
                onBuyAgain(batch)
              }}
              onEdit={() => {
                setOpenMenuId(null)
                onEdit(batch)
              }}
              onDelete={() => {
                setOpenMenuId(null)
                setDeleteError(null)
                setToDelete(batch)
              }}
            />
          ))}
        </div>

        {/* Outside the wide table, so it stays centered on a phone */}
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
      </div>

      <Pagination
        page={currentPage}
        totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
        onChange={setPage}
        rangeStart={rangeStart}
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + batches.length - 1}
        totalItems={totalItems}
        itemLabel="stok masuk"
        more={more}
      />

      {detail && (
        <BatchDetailDrawer
          batch={detail}
          onClose={() => setDetail(null)}
          onEdit={() => {
            setDetail(null)
            onEdit(detail)
          }}
        />
      )}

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
