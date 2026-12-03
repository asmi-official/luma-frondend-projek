type IconProps = {
  size?: number
  className?: string
}

export default function PlugZapIcon({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M6.3 20.3C6.62 20.62 7.05 20.8 7.5 20.8C7.95 20.8 8.38 20.62 8.7 20.3L12 17L7 12L3.7 15.3C3.38 15.62 3.2 16.05 3.2 16.5C3.2 16.95 3.38 17.38 3.7 17.7L6.3 20.3Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 22L5 19M7.5 13.5L10 11M10.5 16.5L13 14M18 3L14 7H20L16 11" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
