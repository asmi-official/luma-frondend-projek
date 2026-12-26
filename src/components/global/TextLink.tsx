import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type TextLinkProps = {
  children: ReactNode
  /** Page to open */
  to?: string
  /** Action instead of a page */
  onClick?: () => void
  className?: string
}

const BASE_CLASS = 'inline-flex shrink-0 items-center gap-0.5 text-[13px] leading-[19.5px] font-semibold whitespace-nowrap'

/**
 * Blue "Lihat Semua ›" style link. With neither `to` nor `onClick` it shows as unavailable
 * (for pages that do not exist yet) instead of doing nothing on click.
 */
export default function TextLink({ children, to, onClick, className = '' }: TextLinkProps) {
  const content = (
    <>
      {children}
      <ChevronRight size={16} />
    </>
  )

  if (to) {
    return (
      <Link to={to} className={`${BASE_CLASS} text-[#4e5bd6] hover:text-[#3f4bc0] ${className}`}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      title={onClick ? undefined : 'Segera hadir'}
      className={`${BASE_CLASS} text-[#4e5bd6] hover:text-[#3f4bc0] disabled:cursor-not-allowed disabled:text-[#a5acec] ${className}`}
    >
      {content}
    </button>
  )
}
