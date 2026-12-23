import { Pencil, Scale, Trash2, Wheat } from 'lucide-react'
import { useState } from 'react'
import { useDeleteIngredient, useIngredients, type Ingredient } from '../../api/ingredient'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatQuantity } from '../../utils/quantity'
import ActionMenu from '../global/ActionMenu'
import ConfirmDeleteModal from '../global/ConfirmDeleteModal'
import EmptyState from '../global/EmptyState'
import ListToolbar, { ToolbarSearch } from '../global/ListToolbar'
import Pagination from '../global/Pagination'

const PAGE_SIZE = 10

type IngredientListProps = {
  onEdit: (ingredient: Ingredient) => void
  /** Opens the stock adjustment form for this ingredient */
  onAdjustStock: (ingredient: Ingredient) => void
  onDeleted: (message: { title: string; description: string }) => void
}

/** Ingredients with their stock and how much each linked product takes per sale */
export default function IngredientList({ onEdit, onAdjustStock, onDeleted }: IngredientListProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Ingredient | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const deleteMutation = useDeleteIngredient()

  const { data, isLoading, isError } = useIngredients({
    search: debouncedSearch || undefined,
    sort: 'name',
    order: 'asc',
    page,
    limit: PAGE_SIZE,
  })
  const ingredients = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const totalItems = data?.meta.total ?? 0
  const rangeStart = ingredients.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1

  const handleDelete = () => {
    if (!toDelete) return
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        // The last row of a page is gone, and the page with it
        if (ingredients.length === 1) setPage(Math.max(1, currentPage - 1))
        onDeleted({ title: 'Bahan dihapus', description: `${toDelete.name} tidak lagi mengurangi stok saat produknya terjual` })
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
            placeholder="Cari nama bahan..."
          />
        }
      />

      {deleteError && (
        <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{deleteError}</p>
      )}

      <div className="w-full rounded-xl border border-[#ebedf1] bg-white">
        {isLoading && <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data bahan...</p>}
        {isError && <p className="py-10 text-center text-sm text-[#d1293d]">Data bahan gagal dimuat. Silakan coba lagi.</p>}
        {!isLoading && !isError && ingredients.length === 0 && (
          <EmptyState
            icon={<Wheat size={24} />}
            title={debouncedSearch ? 'Bahan tidak ditemukan' : 'Belum ada bahan baku'}
            description={
              debouncedSearch
                ? 'Coba kata kunci lain.'
                : 'Tambahkan bahan seperti beras atau susu, lalu hubungkan ke produk yang memakainya.'
            }
          />
        )}

        {ingredients.map((ingredient) => (
          <div key={ingredient.id} className="flex items-start gap-3 border-b border-[#f0f1f5] px-4 py-3.5 last:border-b-0">
            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <div className="flex shrink-0 flex-col gap-0.5 leading-[1.4] sm:w-[200px]">
                <p className="text-sm font-medium break-words text-[#20242d]">{ingredient.name}</p>
                <p className={`text-sm font-semibold ${ingredient.stock > 0 ? 'text-[#4e5bd6]' : 'text-[#d1293d]'}`}>
                  {ingredient.stock > 0 ? `${formatQuantity(ingredient.stock)} ${ingredient.unit?.value_param ?? ''}` : 'Habis'}
                </p>
              </div>

              <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                {ingredient.products.length === 0 && (
                  <p className="text-xs leading-[1.4] text-[#8f99a7]">Belum dihubungkan ke produk</p>
                )}
                {ingredient.products.map((item) => (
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
              isOpen={openMenuId === ingredient.id}
              onToggle={() => setOpenMenuId((current) => (current === ingredient.id ? null : ingredient.id))}
              ariaLabel={`Aksi untuk ${ingredient.name}`}
              items={[
                { label: 'Sesuaikan Stok', icon: <Scale size={16} />, onClick: () => onAdjustStock(ingredient) },
                { label: 'Ubah', icon: <Pencil size={16} />, onClick: () => onEdit(ingredient) },
                {
                  label: 'Hapus',
                  icon: <Trash2 size={16} />,
                  destructive: true,
                  onClick: () => {
                    setDeleteError(null)
                    setToDelete(ingredient)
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
        rangeEnd={rangeStart === 0 ? 0 : rangeStart + ingredients.length - 1}
        totalItems={totalItems}
        itemLabel="bahan"
      />

      <ConfirmDeleteModal
        open={toDelete !== null}
        itemName={toDelete?.name ?? ''}
        entityLabel="bahan"
        description={
          <>
            <span className="font-medium">{toDelete?.name}</span> dan takarannya di semua produk akan dihapus. Produk tanpa
            bahan lain kembali memakai stok produknya sendiri.
          </>
        }
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
