import type { ButtonHTMLAttributes, ReactNode } from 'react'

type PanelButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  icon?: ReactNode
  isOutlined?: boolean
}

/** Large button at the bottom of a panel, or between its sections */
export default function PanelButton({ icon, isOutlined = false, children, type = 'button', ...props }: PanelButtonProps) {
  const look = isOutlined ? 'border border-[#4e5bd6] bg-white text-[#4e5bd6] hover:bg-[#f7f8fc]' : 'bg-[#4e5bd6] text-white hover:bg-[#3f4bc0]'
  return (
    <button {...props} type={type} className={`flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold whitespace-nowrap disabled:opacity-60 ${look}`}>
      {icon}
      {children}
    </button>
  )
}
