import { MessageCircle, Pencil, Power, Trash2, Truck } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { suppliersOptions, useDeleteSupplier, useSaveSupplier, type Supplier } from '../../../api/supplier'
import SupplierFormDrawer, { type SupplierFormTarget } from '../../../components/data-master/supplier/SupplierFormDrawer'
import { SupplierCard, SupplierTableHeader, SupplierTableRow } from '../../../components/data-master/supplier/SupplierTable'
import type { ActionMenuItem } from '../../../components/global/ActionMenu'
import BranchPage from '../../../components/global/BranchPage'
import ConfirmDeleteModal from '../../../components/global/ConfirmDeleteModal'
import EmptyState from '../../../components/global/EmptyState'
import FilterDropdown from '../../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../../components/global/ListToolbar'
import PageHeader from '../../../components/global/PageHeader'
import Pagination from '../../../components/global/Pagination'
import ResponsiveList from '../../../components/global/ResponsiveList'
import { SuccessToast } from '../../../components/global/SuccessToast'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { usePagedQuery } from '../../../hooks/usePagedQuery'
import { usePageSize } from '../../../hooks/usePageSize'
import { getApiErrorMessage } from '../../../lib/apiError'
import { whatsappUrl } from '../../../lib/whatsapp'

type SupplierStatus = 'active' | 'inactive'

const STATUS_OPTIONS: { value: SupplierStatus; label: string }[] = [
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
]

export default function SupplierList() {
  return <BranchPage pageTitle="Supplier">{(branch) => <SupplierListContent branchId={branch.id} />}</BranchPage>
}

function SupplierListContent({ branchId }: { branchId: string }) {
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<SupplierStatus | null>(null)
  const [page, setPage] = useState(1)
  const [formTarget, setFormTarget] = useState<SupplierFormTarget | null>(null)
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const keyword = useDebouncedValue(search.trim())
  const deleteMutation = useDeleteSupplier()
  const toggleMutation = useSaveSupplier()

  const { data, isLoading, isError, more } = usePagedQuery(
    (page) =>
      suppliersOptions({
        company_id: branchId,
        search: keyword || undefined,
        active: status ? status === 'active' : undefined,
        page,
        limit: pageSize,
      }),
    page,
  )
  const suppliers = data?.data ?? []
  const currentPage = data?.meta.page ?? page
  const rangeStart = suppliers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1

  const openEdit = (supplier: Supplier) => setFormTarget({ supplier })

  const toggleActive = (supplier: Supplier) =>
    toggleMutation.mutate(
      { id: supplier.id, active: !supplier.active },
      {
        onSuccess: ({ data }) =>
          setToast({ message: data.active ? 'Supplier berhasil diaktifkan' : 'Supplier berhasil dinonaktifkan', description: data.name }),
      },
    )

  const getMenuItems = (supplier: Supplier): ActionMenuItem[] => {
    const chatUrl = whatsappUrl(supplier.phone, '')
    return [
      ...(chatUrl
        ? [{ label: 'Chat WhatsApp', icon: <MessageCircle size={16} />, onClick: () => void window.open(chatUrl, '_blank', 'noopener') }]
        : []),
      { label: 'Ubah', icon: <Pencil size={16} />, onClick: () => openEdit(supplier) },
      { label: supplier.active ? 'Nonaktifkan' : 'Aktifkan', icon: <Power size={16} />, onClick: () => toggleActive(supplier) },
      { label: 'Hapus', icon: <Trash2 size={16} />, onClick: () => setSupplierToDelete(supplier), destructive: true },
    ]
  }

  const handleSaved = (supplier: Supplier) => {
    setToast({ message: formTarget?.supplier ? 'Supplier berhasil diubah' : 'Supplier berhasil ditambahkan', description: supplier.name })
    setFormTarget(null)
  }

  const closeDelete = () => {
    setSupplierToDelete(null)
    deleteMutation.reset()
  }

  const confirmDelete = () => {
    if (!supplierToDelete) return
    deleteMutation.mutate(supplierToDelete.id, {
      onSuccess: () => {
        setToast({ message: 'Supplier berhasil dihapus', description: supplierToDelete.name })
        setPage(1)
        closeDelete()
      },
    })
  }

  let listMessage: ReactNode = null
  if (isLoading) {
    listMessage = <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data supplier...</p>
  } else if (isError) {
    listMessage = <p className="py-10 text-center text-sm text-[#d1293d]">Data supplier gagal dimuat. Silakan coba lagi.</p>
  } else if (suppliers.length === 0) {
    listMessage = (
      <EmptyState
        icon={<Truck size={24} />}
        title={keyword || status ? 'Supplier tidak ditemukan' : 'Belum ada supplier'}
        description={keyword || status ? 'Coba kata pencarian atau status lain.' : 'Tambahkan tempat kamu membeli bahan, lengkap dengan penanggung jawab dan rekeningnya.'}
      />
    )
  }

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Supplier"
          description="Simpan kontak dan rekening tempat kamu membeli bahan."
          actionLabel="Tambah Supplier"
          onAction={() => setFormTarget({ supplier: null })}
        />

        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari supplier..."
            />
          }
        >
          <FilterDropdown
            allLabel="Semua Status"
            icon="circle-dot"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          />
        </ListToolbar>

        {toggleMutation.isError && <p className="text-sm text-[#d1293d]">{getApiErrorMessage(toggleMutation.error)}</p>}

        <ResponsiveList
          message={listMessage}
          cards={suppliers.map((supplier) => (
            <SupplierCard key={supplier.id} supplier={supplier} menuItems={getMenuItems(supplier)} onEdit={() => openEdit(supplier)} />
          ))}
        >
          <SupplierTableHeader />
          {suppliers.map((supplier, index) => (
            <SupplierTableRow
              key={supplier.id}
              supplier={supplier}
              menuItems={getMenuItems(supplier)}
              onEdit={() => openEdit(supplier)}
              isAlternate={index % 2 === 1}
            />
          ))}
        </ResponsiveList>

        <Pagination
          page={currentPage}
          totalPages={Math.max(1, data?.meta.total_pages ?? 1)}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeStart === 0 ? 0 : rangeStart + suppliers.length - 1}
          totalItems={data?.meta.total ?? 0}
          itemLabel="supplier"
          more={more}
        />
      </div>

      <SupplierFormDrawer target={formTarget} branchId={branchId} onClose={() => setFormTarget(null)} onSaved={handleSaved} />

      <ConfirmDeleteModal
        open={supplierToDelete !== null}
        itemName={supplierToDelete?.name ?? ''}
        entityLabel="supplier"
        description={
          deleteMutation.isError ? <span className="text-[#d1293d]">{getApiErrorMessage(deleteMutation.error)}</span> : undefined
        }
        isLoading={deleteMutation.isPending}
        onCancel={closeDelete}
        onConfirm={confirmDelete}
      />
    </>
  )
}
