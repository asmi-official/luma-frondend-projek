import { FileText } from 'lucide-react'

type IconProps = {
  size?: number
  className?: string
}

// 1px stroke at any size, like the other sidebar icons
export default function FileTextIcon({ size = 18, className }: IconProps) {
  return <FileText size={size} className={className} strokeWidth={1} absoluteStrokeWidth />
}
