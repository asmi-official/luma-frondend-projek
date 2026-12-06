import { Film, Play } from 'lucide-react'
import type { MarketingAsset } from '../../pages/pemasaran/types'

type AssetThumbProps = {
  asset: Pick<MarketingAsset, 'name' | 'media_type' | 'file_url' | 'thumbnail_url'>
  className?: string
}

/** Square preview of an asset: the image, or the frame of a video with a play badge */
export default function AssetThumb({ asset, className = '' }: AssetThumbProps) {
  const src = asset.media_type === 'video' ? asset.thumbnail_url : asset.file_url

  return (
    <div className={`relative overflow-hidden bg-[#f7f8fc] ${className}`}>
      {src ? (
        <img src={src} alt={asset.name} loading="lazy" className="size-full object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center text-[#8f99a7]">
          <Film size={28} />
        </span>
      )}
      {asset.media_type === 'video' && (
        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
          <Play size={10} fill="currentColor" /> Video
        </span>
      )}
    </div>
  )
}
