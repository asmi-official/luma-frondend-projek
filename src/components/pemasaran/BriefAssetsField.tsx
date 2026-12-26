import { ImagePlus, Package, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useProducts } from '../../api/product'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { BRIEF_ASSET_KINDS, type BriefAssetKind } from '../../pages/pemasaran/types'
import SearchableSelect from '../global/SearchableSelect'

const MAX_FILE_BYTES = 10 * 1024 * 1024

const HINTS: Record<BriefAssetKind, string> = {
  logo: 'Logo ditempel apa adanya, tidak digambar ulang.',
  foto_produk: 'Pakai foto asli produk supaya AI tidak mengubah bentuk botol, kemasan, atau label.',
  contoh_gaya: 'Unggah 1 sampai 3 poster brand kamu yang sudah bagus. AI meniru gayanya di setiap gambar supaya terlihat satu seri.',
}

/** An asset as shown in the form: saved already (savedId), or added here and uploaded when the brief is saved */
export type DraftBriefAsset = {
  key: string
  kind: BriefAssetKind
  name: string
  previewUrl: string
  savedId?: string
  file?: File
  product_id?: string
}

type BriefAssetsFieldProps = {
  branchId: string
  value: DraftBriefAsset[]
  onChange: (value: DraftBriefAsset[]) => void
}

/** Logo, real product photos and style samples the AI works from: uploaded images, or photos of Luma products */
export default function BriefAssetsField({ branchId, value, onChange }: BriefAssetsFieldProps) {
  const [kind, setKind] = useState<BriefAssetKind>('foto_produk')
  const [isPickingProduct, setIsPickingProduct] = useState(false)
  const [productSearch, setProductSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const debouncedSearch = useDebouncedValue(productSearch, 300)
  const products = useProducts({
    page: 1,
    limit: 20,
    search: debouncedSearch || undefined,
    filter: [{ key: 'company_id', operator: 'equal', value: branchId }],
  })
  // only products with a photo can be an asset
  const productOptions = (products.data?.data ?? [])
    .filter((product) => product.photo_url && !value.some((asset) => asset.product_id === product.id))
    .map((product) => ({ value: product.id, label: product.name, photo_url: product.photo_url! }))

  const addFiles = (files: FileList | null) => {
    if (!files) return
    const images = [...files].filter((file) => file.type.startsWith('image/'))
    const tooBig = images.find((file) => file.size > MAX_FILE_BYTES)
    setError(
      images.length < files.length ? 'Hanya file gambar yang bisa dipakai.' : tooBig ? `${tooBig.name} lebih dari 10 MB.` : null,
    )
    const accepted = images.filter((file) => file.size <= MAX_FILE_BYTES)
    onChange([
      ...value,
      ...accepted.map((file) => ({
        key: crypto.randomUUID(),
        kind,
        name: file.name.replace(/\.[^.]+$/, ''),
        previewUrl: URL.createObjectURL(file),
        file,
      })),
    ])
  }

  const remove = (asset: DraftBriefAsset) => {
    if (asset.file) URL.revokeObjectURL(asset.previewUrl)
    onChange(value.filter((item) => item.key !== asset.key))
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap items-center gap-2">
        <span className="text-xs text-[#6a7789]">Jenis aset yang ditambahkan:</span>
        {(Object.keys(BRIEF_ASSET_KINDS) as BriefAssetKind[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setKind(option)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
              kind === option ? 'border-[#4e5bd6] bg-[#f6f7fe] text-[#4e5bd6]' : 'border-[#e9e9ea] text-[#6a7789] hover:border-[#c7c9ce]'
            }`}
          >
            {BRIEF_ASSET_KINDS[option]}
          </button>
        ))}
      </div>

      <div className="grid w-full grid-cols-3 gap-3">
        {value.map((asset) => (
          <div key={asset.key} className="group relative flex flex-col gap-1">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#ebedf1] bg-[#fafafb]">
              <img src={asset.previewUrl} alt={asset.name} className="size-full object-contain" />
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-[#20242d]">
                {BRIEF_ASSET_KINDS[asset.kind]}
              </span>
              <button
                type="button"
                onClick={() => remove(asset)}
                aria-label={`Hapus ${asset.name}`}
                className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-white/90 text-[#6a7789] shadow-sm hover:text-[#c83e50]"
              >
                <X size={14} />
              </button>
            </div>
            <p className="truncate text-xs text-[#6a7789]" title={asset.name}>
              {asset.product_id && <Package size={12} className="mr-1 inline align-[-2px]" />}
              {asset.name}
            </p>
          </div>
        ))}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#c7cbe8] bg-[#f7f8fc] text-[#4e5bd6] hover:border-[#4e5bd6]"
        >
          <ImagePlus size={20} />
          <span className="text-xs font-medium">Unggah Gambar</span>
        </button>
        <button
          type="button"
          onClick={() => setIsPickingProduct((current) => !current)}
          className={`flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-[#4e5bd6] ${
            isPickingProduct ? 'border-[#4e5bd6] bg-[#edeffb]' : 'border-[#c7cbe8] bg-[#f7f8fc] hover:border-[#4e5bd6]'
          }`}
        >
          <Package size={20} />
          <span className="text-xs font-medium">Dari Produk</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          addFiles(event.target.files)
          event.target.value = ''
        }}
      />

      {isPickingProduct && (
        <SearchableSelect
          value=""
          options={productOptions}
          onSearchChange={setProductSearch}
          loading={products.isFetching}
          placeholder="Cari produk yang punya foto..."
          noOptionsText="Tidak ada produk berfoto"
          onChange={(_, option) => {
            if (!option) return
            onChange([
              ...value,
              { key: crypto.randomUUID(), kind, name: option.label, previewUrl: option.photo_url, product_id: option.value },
            ])
            setIsPickingProduct(false)
            setProductSearch('')
          }}
        />
      )}

      {error && <p className="text-xs text-[#d32f2f]">{error}</p>}
      <p className="text-xs leading-[1.5] text-[#8f99a7]">
        {HINTS[kind]} Gambar maks. 10 MB.
      </p>
    </div>
  )
}
