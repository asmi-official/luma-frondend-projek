import { useCallback, useState } from 'react'
import { isAxiosError } from 'axios'
import { Pencil, Power, PowerOff, Trash2 } from 'lucide-react'
import { useDeleteMarketingBrief, marketingBriefsOptions, useToggleMarketingBrief } from '../../api/marketingBrief'
import ActionMenu, { type ActionMenuItem } from '../../components/global/ActionMenu'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import BranchPage from '../../components/global/BranchPage'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { SuccessToast } from '../../components/global/SuccessToast'
import BriefFormDrawer, { type BriefFormTarget } from '../../components/pemasaran/BriefFormDrawer'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import type { MarketingBrief } from './types'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

const MAX_THUMBNAILS = 4

/** First field message, else the general message, from a failed API call */
function getApiErrorMessage(error: unknown) {
  if (!isAxiosError(error)) return 'Terjadi kesalahan. Silakan coba lagi.'
  const data = error.response?.data as { message?: string; errors?: { message: string }[] } | undefined
  return data?.errors?.[0]?.message ?? data?.message ?? 'Terjadi kesalahan. Silakan coba lagi.'
}

function formatShortDate(isoDateTime: string) {
  return new Date(isoDateTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

type BriefCardProps = {
  brief: MarketingBrief
  isMenuOpen: boolean
  onToggleMenu: () => void
  onEdit: () => void
  onToggleActive: () => void
  onDelete: () => void
}

/** One brand: logo, who it targets, its colors, and the product photos the AI works from */
function BriefCard({ brief, isMenuOpen, onToggleMenu, onEdit, onToggleActive, onDelete }: BriefCardProps) {
  const logo = brief.assets.find((asset) => asset.kind === 'logo')
  const photos = brief.assets.filter((asset) => asset.id !== logo?.id)
  const menuItems: ActionMenuItem[] = [
    { label: 'Edit', icon: <Pencil size={16} />, onClick: onEdit },
    brief.is_active
      ? { label: 'Nonaktifkan', icon: <PowerOff size={16} />, onClick: onToggleActive }
      : { label: 'Aktifkan', icon: <Power size={16} />, onClick: onToggleActive },
    { label: 'Hapus', icon: <Trash2 size={16} />, onClick: onDelete, destructive: true },
  ]

  return (
    <div className={`flex w-full flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-5 ${brief.is_active ? '' : 'opacity-70'}`}>
      <div className="flex w-full items-start gap-3">
        {logo ? (
          <img src={logo.file_url} alt="" className="size-11 shrink-0 rounded-xl border border-[#ebedf1] object-contain" />
        ) : (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edeffb] text-base font-semibold text-[#4e5bd6]">
            {brief.brand_name.charAt(0).toUpperCase()}
          </span>
        )}
        <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 flex-col items-start text-left">
          <p className="w-full truncate text-base leading-[1.4] font-semibold text-[#20242d]">{brief.brand_name}</p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">
            Versi {brief.version} · diubah {formatShortDate(brief.updated_at)}
          </p>
        </button>
        <span
          className={`shrink-0 rounded-xl border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
            brief.is_active ? 'border-[#c8e9d4] bg-[#e7f4ec] text-[#149042]' : 'border-[#d9dde2] bg-[#f5f6f7] text-[#8a929b]'
          }`}
        >
          {brief.is_active ? 'Dipakai AI' : 'Nonaktif'}
        </span>
        <ActionMenu isOpen={isMenuOpen} onToggle={onToggleMenu} items={menuItems} ariaLabel={`Menu ${brief.brand_name}`} />
      </div>

      <p className="line-clamp-2 min-h-[40px] text-sm leading-[1.45] text-[#6a7789]">
        {brief.description || 'Belum ada deskripsi brand.'}
      </p>

      <div className="flex w-full flex-wrap gap-2 text-xs">
        {brief.target_audience && (
          <span className="max-w-full truncate rounded-lg bg-[#f7f8fc] px-2 py-1 text-[#6a7789]">{brief.target_audience}</span>
        )}
        {brief.brand_colors.length > 0 && (
          <span className="flex items-center gap-1 rounded-lg bg-[#f7f8fc] px-2 py-1">
            {brief.brand_colors.map((color) => (
              <span key={color} className="size-3.5 rounded border border-black/10" style={{ backgroundColor: color }} />
            ))}
          </span>
        )}
      </div>

      <div className="mt-auto flex w-full items-center gap-2">
        {photos.slice(0, MAX_THUMBNAILS).map((asset) => (
          <img
            key={asset.id}
            src={asset.file_url}
            alt={asset.name ?? ''}
            className="size-12 rounded-lg border border-[#ebedf1] bg-[#fafafb] object-contain"
          />
        ))}
        {photos.length > MAX_THUMBNAILS && (
          <span className="flex size-12 items-center justify-center rounded-lg bg-[#f7f8fc] text-xs font-medium text-[#6a7789]">
            +{photos.length - MAX_THUMBNAILS}
          </span>
        )}
        {photos.length === 0 && (
          <p className="text-xs leading-[1.5] text-[#a65e00]">Belum ada foto produk. Tambahkan foto asli supaya gambar AI akurat.</p>
        )}
      </div>
    </div>
  )
}

export default function BriefPage() {
  return <BranchPage pageTitle="Brief & Aset">{(branch) => <BriefContent branchId={branch.id} />}</BranchPage>
}

function BriefContent({ branchId }: { branchId: string }) {
  const pageSize = usePageSize()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const { data, isLoading, isError, error, more } = usePagedQuery((page) => marketingBriefsOptions({
    company_id: branchId,
    page,
    limit: pageSize,
    search: debouncedSearch.trim() || undefined,
  }), page)
  const toggleBrief = useToggleMarketingBrief()
  const deleteBrief = useDeleteMarketingBrief()
  const [formTarget, setFormTarget] = useState<BriefFormTarget | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<MarketingBrief | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const briefs = data?.data ?? []
  const totalItems = data?.meta.total ?? 0
  const totalPages = Math.max(1, data?.meta.total_pages ?? 1)
  const isSearching = debouncedSearch.trim() !== ''

  const handleToggle = (brief: MarketingBrief) => {
    setOpenMenuId(null)
    setActionError(null)
    toggleBrief.mutate(
      { id: brief.id, is_active: !brief.is_active },
      {
        onSuccess: () =>
          setToast({
            message: brief.is_active ? 'Brief dinonaktifkan' : 'Brief diaktifkan',
            description: brief.is_active ? `${brief.brand_name} tidak dipakai AI dulu.` : `${brief.brand_name} dipakai AI lagi.`,
          }),
        onError: (err) => setActionError(getApiErrorMessage(err)),
      },
    )
  }

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Brief & Aset"
          description="Isi data brand, foto produk, dan target pembeli sekali saja. AI memakainya untuk setiap konten promosi."
          actionLabel="Buat Brief"
          onAction={() => setFormTarget({ mode: 'create' })}
        />

        {(actionError || isError) && (
          <div className="flex w-full items-start gap-3 rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3">
            <DynamicLucideIcon name="circle-alert" size={16} className="mt-0.5 shrink-0 text-[#c83e50]" />
            <p className="min-w-0 flex-1 text-xs leading-[1.6] text-[#c83e50]">{actionError ?? getApiErrorMessage(error)}</p>
          </div>
        )}

        {((data?.count_total ?? 0) > 0 || isSearching) && (
          <ListToolbar
            search={
              <ToolbarSearch
                value={search}
                onChange={(value) => {
                  setSearch(value)
                  setPage(1)
                }}
                placeholder="Cari nama brand..."
              />
            }
          />
        )}

        {isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat brief...</p>}

        {!isLoading && !isError && briefs.length === 0 && (
          <MarketingEmptyCard
            icon="file-text"
            title={isSearching ? 'Brief tidak ditemukan' : 'Belum ada brief'}
            description={
              isSearching
                ? 'Coba kata kunci lain.'
                : 'Klik Buat Brief. Brief pertama akan menjadi acuan AI saat membuat caption, gambar, dan video promosi.'
            }
          />
        )}

        {briefs.length > 0 && (
          <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {briefs.map((brief) => (
              <BriefCard
                key={brief.id}
                brief={brief}
                isMenuOpen={openMenuId === brief.id}
                onToggleMenu={() => setOpenMenuId((current) => (current === brief.id ? null : brief.id))}
                onEdit={() => {
                  setOpenMenuId(null)
                  setFormTarget({ mode: 'edit', brief })
                }}
                onToggleActive={() => handleToggle(brief)}
                onDelete={() => {
                  setOpenMenuId(null)
                  setDeleteTarget(brief)
                }}
              />
            ))}
          </div>
        )}

        {totalItems > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            rangeStart={(page - 1) * pageSize + 1}
            rangeEnd={Math.min(page * pageSize, totalItems)}
            totalItems={totalItems}
            itemLabel="brief"
            more={more}
          />
        )}
      </div>

      <BriefFormDrawer
        branchId={branchId}
        target={formTarget}
        onClose={() => setFormTarget(null)}
        onSaved={(_, message) => setToast({ message: message.title, description: message.description })}
      />

      <CustomConfirmModal
        open={deleteTarget !== null}
        title="Hapus Brief?"
        description={
          <>
            Brief <span className="font-medium">{deleteTarget?.brand_name}</span> beserta logo dan foto yang diunggah di sini akan
            dihapus. Foto dari menu Produk tidak ikut terhapus.
            {deleteBrief.isError && <span className="mt-2 block text-[#c83e50]">{getApiErrorMessage(deleteBrief.error)}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={deleteBrief.isPending}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteBrief.mutate(deleteTarget.id, {
            onSuccess: () => {
              setToast({ message: 'Brief dihapus', description: `${deleteTarget.brand_name} sudah dihapus.` })
              setDeleteTarget(null)
            },
          })
        }}
        onCancel={() => {
          setDeleteTarget(null)
          deleteBrief.reset()
        }}
      />
    </>
  )
}
