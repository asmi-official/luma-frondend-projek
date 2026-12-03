import { Images } from 'lucide-react'

type IconProps = {
  size?: number
  className?: string
}

// 1px stroke at any size, like the other sidebar icons
export default function ImagesIcon({ size = 18, className }: IconProps) {
  return <Images size={size} className={className} strokeWidth={1} absoluteStrokeWidth />
}
