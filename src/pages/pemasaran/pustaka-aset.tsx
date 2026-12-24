import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { FolderInput, FolderPlus, Pencil, Trash2, Upload } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import {
  useAssetFolders,
  assetsOptions,
  useDeleteAsset,
  useDeleteAssetFolder,
  useSaveAssetFolder,
  useUpdateAsset,
  useUploadAsset,
} from '../../api/marketingAssets'
import ActionMenu, { type ActionMenuItem } from '../../components/global/ActionMenu'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import BranchPage from '../../components/global/BranchPage'
import FilterDropdown from '../../components/global/FilterDropdown'
import ListToolbar, { ToolbarSearch } from '../../components/global/ListToolbar'
import PageHeader from '../../components/global/PageHeader'
import Pagination from '../../components/global/Pagination'
import { SuccessToast } from '../../components/global/SuccessToast'
import AssetThumb from '../../components/pemasaran/AssetThumb'
import FormDialog from '../../components/pemasaran/FormDialog'
import { dialogInputSx } from '../../components/pemasaran/formStyles'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../lib/apiError'
import { captureVideoThumbnail } from '../../lib/videoThumbnail'
import type { MarketingAsset, MarketingAssetFolder, MarketingAssetMediaType } from './types'
import { usePagedQuery } from '../../hooks/usePagedQuery'
import { usePageSize } from '../../hooks/usePageSize'

const ACCEPTED_FILES = 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm'
const MEDIA_FILTERS: { value: MarketingAssetMediaType; label: string }[] = [
  { value: 'image', label: 'Gambar' },
  { value: 'video', label: 'Video' },
]

type NameTarget = { kind: 'new-folder' } | { kind: 'rename-folder'; folder: MarketingAssetFolder } | { kind: 'rename-asset'; asset: MarketingAsset }
type DeleteTarget = { kind: 'folder'; folder: MarketingAssetFolder } | { kind: 'asset'; asset: MarketingAsset }

export default function AssetLibraryPage() {
  return <BranchPage pageTitle="Pustaka Aset">{(branch) => <AssetLibraryContent branchId={branch.id} />}</BranchPage>
}

function AssetLibraryContent({ branchId }: { branchId: string }) {
  const pageSize = usePageSize()
  const folders = useAssetFolders(branchId)
  const [pickedFolderId, setFolderId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [mediaType, setMediaType] = useState<MarketingAssetMediaType | null>(null)
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)

  const folderList = folders.data?.data ?? []
  // the first folder is opened; a deleted folder falls back to the first one left
  const activeFolder = folderList.find((folder) => folder.id === pickedFolderId) ?? folderList[0] ?? null
  const folderId = activeFolder?.id ?? null

  const assets = usePagedQuery((page) => assetsOptions(
    {
      folder_id: folderId ?? undefined,
      media_type: mediaType ?? undefined,
      search: debouncedSearch.trim() || undefined,
      page,
      limit: pageSize,
    },
    { enabled: folderId !== null },
  ), page)
  const assetList = assets.data?.data ?? []
  const totalItems = assets.data?.meta.total ?? 0
  const totalPages = Math.max(1, assets.data?.meta.total_pages ?? 1)

  const saveFolder = useSaveAssetFolder()
  const deleteFolder = useDeleteAssetFolder()
  const updateAsset = useUpdateAsset()
  const deleteAsset = useDeleteAsset()
  const uploadAsset = useUploadAsset()

  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [nameTarget, setNameTarget] = useState<NameTarget | null>(null)
  const [nameValue, setNameValue] = useState('')
  const [moveTarget, setMoveTarget] = useState<MarketingAsset | null>(null)
  const [moveFolderId, setMoveFolderId] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [dialogError, setDialogError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openNameDialog = (target: NameTarget) => {
    setOpenMenuId(null)
    setDialogError(null)
    setNameValue(target.kind === 'rename-folder' ? target.folder.name : target.kind === 'rename-asset' ? target.asset.name : '')
    setNameTarget(target)
  }

  const submitName = () => {
    if (!nameTarget) return
    const name = nameValue.trim()
    if (!name) return setDialogError('Nama wajib diisi')
    const onError = (error: unknown) => setDialogError(getApiErrorMessage(error))

    if (nameTarget.kind === 'rename-asset') {
      updateAsset.mutate(
        { id: nameTarget.asset.id, name },
        { onSuccess: () => (setNameTarget(null), setToast({ message: 'Nama aset diubah', description: name })), onError },
      )
      return
    }
    saveFolder.mutate(
      { id: nameTarget.kind === 'rename-folder' ? nameTarget.folder.id : undefined, name, companyId: branchId },
      {
        onSuccess: ({ data }) => {
          if (nameTarget.kind === 'new-folder') {
            setFolderId(data.id)
            setPage(1)
          }
          setNameTarget(null)
          setToast({ message: nameTarget.kind === 'new-folder' ? 'Folder dibuat' : 'Nama folder diubah', description: data.name })
        },
        onError,
      },
    )
  }

  const submitMove = () => {
    if (!moveTarget || !moveFolderId) return
    const folder = folderList.find((item) => item.id === moveFolderId)
    updateAsset.mutate(
      { id: moveTarget.id, folder_id: moveFolderId },
      {
        onSuccess: () => {
          setMoveTarget(null)
          setToast({ message: 'Aset dipindahkan', description: `${moveTarget.name} sekarang di folder ${folder?.name ?? ''}` })
        },
        onError: (error) => setDialogError(getApiErrorMessage(error)),
      },
    )
  }

  // files are sent one by one; a video goes with a frame of it so the AI can read it as a reference
  const uploadFiles = async (files: File[]) => {
    if (!folderId || files.length === 0) return
    setActionError(null)
    setUploadProgress({ done: 0, total: files.length })
    const failed: string[] = []
    for (const [index, file] of files.entries()) {
      try {
        const thumbnail = file.type.startsWith('video/') ? await captureVideoThumbnail(file) : null
        await uploadAsset.mutateAsync({ folderId, file, thumbnail })
      } catch (error) {
        failed.push(`${file.name}: ${getApiErrorMessage(error)}`)
      }
      setUploadProgress({ done: index + 1, total: files.length })
    }
    setUploadProgress(null)
    const uploaded = files.length - failed.length
    if (uploaded > 0) setToast({ message: `${uploaded} aset diunggah`, description: `Tersimpan di folder ${activeFolder?.name ?? ''}` })
    if (failed.length > 0) setActionError(`Gagal diunggah: ${failed.join('; ')}`)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    const onError = (error: unknown) => setDialogError(getApiErrorMessage(error))
    if (deleteTarget.kind === 'folder') {
      deleteFolder.mutate(deleteTarget.folder.id, {
        onSuccess: () => (setDeleteTarget(null), setToast({ message: 'Folder dihapus', description: deleteTarget.folder.name })),
        onError,
      })
    } else {
      deleteAsset.mutate(deleteTarget.asset.id, {
        onSuccess: () => (setDeleteTarget(null), setToast({ message: 'Aset dihapus', description: deleteTarget.asset.name })),
        onError,
      })
    }
  }

  const folderMenu = (folder: MarketingAssetFolder): ActionMenuItem[] => [
    { label: 'Ganti Nama', icon: <Pencil size={16} />, onClick: () => openNameDialog({ kind: 'rename-folder', folder }) },
    {
      label: 'Hapus',
      icon: <Trash2 size={16} />,
      destructive: true,
      onClick: () => (setOpenMenuId(null), setDialogError(null), setDeleteTarget({ kind: 'folder', folder })),
    },
  ]

  const assetMenu = (asset: MarketingAsset): ActionMenuItem[] => [
    { label: 'Ganti Nama', icon: <Pencil size={16} />, onClick: () => openNameDialog({ kind: 'rename-asset', asset }) },
    {
      label: 'Pindahkan',
      icon: <FolderInput size={16} />,
      onClick: () => {
        setOpenMenuId(null)
        setDialogError(null)
        setMoveFolderId(folderList.find((folder) => folder.id !== asset.folder_id)?.id ?? '')
        setMoveTarget(asset)
      },
    },
    {
      label: 'Hapus',
      icon: <Trash2 size={16} />,
      destructive: true,
      onClick: () => (setOpenMenuId(null), setDialogError(null), setDeleteTarget({ kind: 'asset', asset })),
    },
  ]

  const isUploading = uploadProgress !== null
  const isFiltering = debouncedSearch.trim() !== '' || mediaType !== null

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="Pustaka Aset"
          description="Simpan gambar dan video contoh. Saat membuat konten, pilih sebagai referensi: AI meniru gaya editingnya, warnanya tetap warna brand."
          actionLabel={isUploading ? `Mengunggah ${uploadProgress.done}/${uploadProgress.total}` : 'Unggah Aset'}
          actionIcon={<Upload size={18} className="text-[#fdfeff]" />}
          onAction={() => {
            if (isUploading) return
            if (!folderId) return openNameDialog({ kind: 'new-folder' })
            fileInputRef.current?.click()
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_FILES}
          className="hidden"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? [])
            event.target.value = ''
            void uploadFiles(files)
          }}
        />

        {(actionError || folders.isError || assets.isError) && (
          <div className="flex w-full items-start gap-3 rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3">
            <DynamicLucideIcon name="circle-alert" size={16} className="mt-0.5 shrink-0 text-[#c83e50]" />
            <p className="min-w-0 flex-1 text-xs leading-[1.6] text-[#c83e50]">
              {actionError ?? getApiErrorMessage(folders.error ?? assets.error)}
            </p>
          </div>
        )}

        {folders.isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat folder...</p>}

        {!folders.isLoading && folderList.length === 0 && !folders.isError && (
          <div className="flex w-full flex-col items-center gap-4">
            <MarketingEmptyCard
              icon="folder-open"
              title="Belum ada folder"
              description="Buat folder dulu, mis. Referensi Promo atau Feed Lebaran, lalu unggah gambar dan video contoh ke dalamnya."
            />
            <button
              type="button"
              onClick={() => openNameDialog({ kind: 'new-folder' })}
              className="flex items-center gap-2 rounded-lg bg-[#4e5bd6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3f4bc0]"
            >
              <FolderPlus size={16} /> Buat Folder
            </button>
          </div>
        )}

        {folderList.length > 0 && (
          <div className="flex w-full flex-col gap-5 lg:flex-row lg:items-start">
            <aside className="flex w-full shrink-0 flex-col gap-2 rounded-2xl border border-[#ebedf1] bg-white p-3 lg:w-[260px]">
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-semibold tracking-wide text-[#8f99a7] uppercase">Folder</p>
                <button
                  type="button"
                  onClick={() => openNameDialog({ kind: 'new-folder' })}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#4e5bd6] hover:bg-[#f7f8fc]"
                >
                  <FolderPlus size={14} /> Baru
                </button>
              </div>
              <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:overflow-visible">
                {folderList.map((folder) => {
                  const isActive = folder.id === folderId
                  return (
                    <div
                      key={folder.id}
                      className={`flex shrink-0 items-center gap-1 rounded-xl pr-1 lg:w-full ${isActive ? 'bg-[#edeffb]' : 'hover:bg-[#f7f8fc]'}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setFolderId(folder.id)
                          setPage(1)
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left"
                      >
                        <DynamicLucideIcon name={isActive ? 'folder-open' : 'folder'} size={16} className={isActive ? 'text-[#4e5bd6]' : 'text-[#6a7789]'} />
                        <span className={`truncate text-sm ${isActive ? 'font-medium text-[#4e5bd6]' : 'text-[#20242d]'}`}>{folder.name}</span>
                        <span className="ml-auto pl-2 text-xs text-[#8f99a7]">{folder.asset_count}</span>
                      </button>
                      <ActionMenu
                        isOpen={openMenuId === `folder-${folder.id}`}
                        onToggle={() => setOpenMenuId((current) => (current === `folder-${folder.id}` ? null : `folder-${folder.id}`))}
                        items={folderMenu(folder)}
                        ariaLabel={`Menu folder ${folder.name}`}
                      />
                    </div>
                  )
                })}
              </div>
            </aside>

            <section className="flex min-w-0 flex-1 flex-col gap-4">
              <ListToolbar
                search={
                  <ToolbarSearch
                    value={search}
                    onChange={(value) => {
                      setSearch(value)
                      setPage(1)
                    }}
                    placeholder={`Cari di ${activeFolder?.name ?? 'folder'}...`}
                  />
                }
              >
                <FilterDropdown
                  allLabel="Semua Jenis"
                  options={MEDIA_FILTERS}
                  value={mediaType}
                  onChange={(value) => {
                    setMediaType(value)
                    setPage(1)
                  }}
                  icon="images"
                />
              </ListToolbar>

              {assets.isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat aset...</p>}

              {!assets.isLoading && !assets.isError && assetList.length === 0 && (
                <MarketingEmptyCard
                  icon={isFiltering ? 'search' : 'image-plus'}
                  title={isFiltering ? 'Aset tidak ditemukan' : 'Folder ini masih kosong'}
                  description={
                    isFiltering
                      ? 'Coba kata kunci atau jenis lain.'
                      : 'Klik Unggah Aset. Gambar JPG, PNG, WEBP, GIF atau video MP4, MOV, WEBM sampai 100 MB.'
                  }
                />
              )}

              {assetList.length > 0 && (
                <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {assetList.map((asset) => (
                    <div key={asset.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#ebedf1] bg-white">
                      <a href={asset.file_url} target="_blank" rel="noreferrer" aria-label={`Buka ${asset.name}`}>
                        <AssetThumb asset={asset} className="aspect-square w-full" />
                      </a>
                      <div className="flex items-center gap-1 py-2 pr-1 pl-3">
                        <p className="min-w-0 flex-1 truncate text-sm text-[#20242d]" title={asset.name}>
                          {asset.name}
                        </p>
                        <ActionMenu
                          isOpen={openMenuId === asset.id}
                          onToggle={() => setOpenMenuId((current) => (current === asset.id ? null : asset.id))}
                          items={assetMenu(asset)}
                          ariaLabel={`Menu ${asset.name}`}
                        />
                      </div>
                    </div>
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
                  itemLabel="aset"
                  more={assets.more}
                />
              )}
            </section>
          </div>
        )}
      </div>

      <FormDialog
        open={nameTarget !== null}
        title={nameTarget?.kind === 'new-folder' ? 'Folder Baru' : nameTarget?.kind === 'rename-folder' ? 'Ganti Nama Folder' : 'Ganti Nama Aset'}
        confirmText={nameTarget?.kind === 'new-folder' ? 'Buat Folder' : 'Simpan'}
        isLoading={saveFolder.isPending || updateAsset.isPending}
        error={dialogError}
        onSubmit={submitName}
        onClose={() => setNameTarget(null)}
      >
        <TextField
          autoFocus
          value={nameValue}
          onChange={(event) => setNameValue(event.target.value)}
          placeholder={nameTarget?.kind === 'rename-asset' ? 'Nama aset' : 'Mis. Referensi Promo'}
          slotProps={{ htmlInput: { maxLength: nameTarget?.kind === 'rename-asset' ? 150 : 100 } }}
          sx={dialogInputSx}
          fullWidth
        />
      </FormDialog>

      <FormDialog
        open={moveTarget !== null}
        title="Pindahkan Aset"
        description={moveTarget ? `Pilih folder tujuan untuk ${moveTarget.name}.` : undefined}
        confirmText="Pindahkan"
        isLoading={updateAsset.isPending}
        error={dialogError ?? (folderList.length < 2 ? 'Buat folder lain dulu untuk memindahkan aset.' : null)}
        onSubmit={submitMove}
        onClose={() => setMoveTarget(null)}
      >
        <TextField select value={moveFolderId} onChange={(event) => setMoveFolderId(event.target.value)} sx={dialogInputSx} fullWidth>
          {folderList
            .filter((folder) => folder.id !== moveTarget?.folder_id)
            .map((folder) => (
              <MenuItem key={folder.id} value={folder.id}>
                {folder.name}
              </MenuItem>
            ))}
        </TextField>
      </FormDialog>

      <CustomConfirmModal
        open={deleteTarget !== null}
        title={deleteTarget?.kind === 'folder' ? 'Hapus Folder?' : 'Hapus Aset?'}
        description={
          <>
            {deleteTarget?.kind === 'folder' ? (
              <>
                Folder <span className="font-medium">{deleteTarget.folder.name}</span> akan dihapus. Folder yang masih berisi aset tidak bisa
                dihapus.
              </>
            ) : (
              <>
                <span className="font-medium">{deleteTarget?.asset.name}</span> akan dihapus dari Pustaka Aset. Konten yang pernah memakainya
                sebagai referensi tetap tersimpan.
              </>
            )}
            {dialogError && <span className="mt-2 block text-[#c83e50]">{dialogError}</span>}
          </>
        }
        icon={<Trash2 size={22} />}
        confirmText="Ya, Hapus"
        isLoading={deleteFolder.isPending || deleteAsset.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}
