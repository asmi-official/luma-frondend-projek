import type { SocialPlatform } from '../../pages/pemasaran/types'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

/** The platform's logo (photo_url) if it has one, else its icon on a tile in the platform's colours */
export default function PlatformMark({ platform, size = 32 }: { platform: SocialPlatform | null | undefined; size?: number }) {
  if (platform?.photo_url) {
    return <img src={platform.photo_url} alt="" className="shrink-0 rounded-lg object-cover" style={{ width: size, height: size }} />
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-lg"
      style={{ width: size, height: size, backgroundColor: platform?.color_bg_icon ?? '#edeffb', color: platform?.color_icon ?? '#4e5bd6' }}
    >
      <DynamicLucideIcon name={platform?.icon ?? 'share-2'} size={Math.round(size * 0.55)} />
    </span>
  )
}
