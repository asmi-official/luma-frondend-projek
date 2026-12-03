import { Share2 } from 'lucide-react'

type IconProps = {
  size?: number
  className?: string
}

// 1px stroke at any size, like the other sidebar icons
export default function Share2Icon({ size = 18, className }: IconProps) {
  return <Share2 size={size} className={className} strokeWidth={1} absoluteStrokeWidth />
}
