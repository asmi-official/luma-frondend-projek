import { CalendarClock } from 'lucide-react'

type IconProps = {
  size?: number
  className?: string
}

// 1px stroke at any size, like the other sidebar icons
export default function CalendarClockIcon({ size = 18, className }: IconProps) {
  return <CalendarClock size={size} className={className} strokeWidth={1} absoluteStrokeWidth />
}
