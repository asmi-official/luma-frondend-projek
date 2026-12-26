import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { useAssetFolders, useAssets } from '../../api/marketingAssets'
import type { MarketingAsset } from '../../pages/pemasaran/types'
import AssetThumb from './AssetThumb'
import MenuLink from '../global/MenuLink'

export const MAX_REFERENCES = 3

type ReferencePickerDialogProps = {
  branchId: string
  open: boolean
  /** already picked; kept when switching folders. Mount the dialog only while open, so it starts from this */
  value: MarketingAsset[]
  onClose: () => void
  onConfirm: (assets: MarketingAsset[]) => void
}

/** Pick up to 3 assets of the Pustaka Aset, from any folder, whose editing style the AI copies */
export default function ReferencePickerDialog({ branchId, open, value, onClose, onConfirm }: ReferencePickerDialogProps) {
  const folders = useAssetFolders(branchId)
  const folderList = folders.data?.data ?? []
  const [pickedFolderId, setFolderId] = useState<string | null>(null)
  const folderId = pickedFolderId ?? folderList[0]?.id ?? null
  const [picked, setPicked] = useState<MarketingAsset[]>(value)

  const assets = useAssets({ folder_id: folderId ?? undefined, limit: 60 }, { enabled: open && folderId !== null })
  const assetList = assets.data?.data ?? []

  const toggle = (asset: MarketingAsset) =>
    setPicked((current) =>
      current.some((item) => item.id === asset.id)
        ? current.filter((item) => item.id !== asset.id)
        : current.length >= MAX_REFERENCES
          ? current
          : [...current, asset],
    )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '760px', maxWidth: 'calc(100vw - 32px)', height: 'min(640px, calc(100vh - 32px))', borderRadius: '16px', m: 2 } },
      }}
    >
      <div className="flex h-full w-full flex-col">
        <div className="flex w-full shrink-0 items-start gap-3 border-b border-[#e7e9ed] px-4 sm:px-6 py-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">Pilih Referensi Gaya</p>
            <p className="text-xs leading-[1.5] text-[#8f99a7]">
              AI meniru layout, tipografi, dan efek editingnya. Warna tetap warna brand. Maksimal {MAX_REFERENCES} aset.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup pilih referensi" className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]">
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        {folderList.length > 0 && (
          <div className="flex w-full shrink-0 gap-2 overflow-x-auto border-b [scrollbar-width:none] border-[#e7e9ed] px-4 sm:px-6 py-3">
            {folderList.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => setFolderId(folder.id)}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-sm ${
                  folder.id === folderId ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]' : 'border-[#e9e9ea] text-[#20242d] hover:border-[#c7c9ce]'
                }`}
              >
                {folder.name} <span className="text-xs text-[#8f99a7]">{folder.asset_count}</span>
              </button>
            ))}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          {folders.isLoading || assets.isLoading ? (
            <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat aset...</p>
          ) : folderList.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#8f99a7]">Pustaka Aset masih kosong. Unggah contoh gambar atau video di <MenuLink menu="Pustaka Aset" />.</p>
          ) : assetList.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#8f99a7]">Folder ini masih kosong.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {assetList.map((asset) => {
                const index = picked.findIndex((item) => item.id === asset.id)
                const isPicked = index !== -1
                const isDisabled = !isPicked && (picked.length >= MAX_REFERENCES || (asset.media_type === 'video' && !asset.thumbnail_url))
                return (
                  <button
                    key={asset.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggle(asset)}
                    title={asset.media_type === 'video' && !asset.thumbnail_url ? 'Video tanpa pratinjau tidak bisa dipakai sebagai referensi' : asset.name}
                    className={`relative flex flex-col overflow-hidden rounded-xl border-2 text-left ${
                      isPicked ? 'border-[#4e5bd6]' : 'border-transparent'
                    } ${isDisabled ? 'cursor-not-allowed opacity-40' : ''}`}
                  >
                    <AssetThumb asset={asset} className="aspect-square w-full rounded-lg" />
                    <p className="truncate px-1 pt-1 text-xs text-[#20242d]">{asset.name}</p>
                    {isPicked && (
                      <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-[#4e5bd6] text-xs font-semibold text-white">
                        {index + 1}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex w-full shrink-0 items-center gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4">
          <p className="flex-1 text-xs text-[#6a7789]">
            {picked.length}/{MAX_REFERENCES} dipilih
          </p>
          <Button
            variant="contained"
            onClick={() => onConfirm(picked)}
            startIcon={<Check size={16} />}
            sx={{
              height: '36px',
              px: '16px',
              bgcolor: '#4e5bd6',
              textTransform: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
            }}
          >
            Pakai Referensi
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
