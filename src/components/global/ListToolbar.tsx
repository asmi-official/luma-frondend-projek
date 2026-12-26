import { Children, type ReactNode } from 'react'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

type ListToolbarProps = {
  /** Usually a <ToolbarSearch /> */
  search: ReactNode
  /** Filters and buttons, e.g. <FilterDropdown /> and <ToolbarExportButton /> */
  children?: ReactNode
}

/**
 * Search + filters row of a list page.
 *
 * Phones (below md), by number of filters/buttons:
 * - 1-2: on the same row as the search, as icon buttons
 * - 3-5: one row of that many columns under the search (icon buttons stay large enough to tap)
 * - 6+:  rows of 3 or 4 columns, whichever splits them evenly
 *
 * From md: labelled filters on the search's row; when they do not fit (e.g. tablets with many filters)
 * they move to the next row and wrap there, instead of squeezing the search or hiding off-screen.
 */
// static class names, so Tailwind keeps them in the build
const GRID_COLUMNS: Record<number, string> = { 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5' }
const gridColumns = (count: number) => GRID_COLUMNS[count] ?? (count % 3 === 0 ? 'grid-cols-3' : 'grid-cols-4')

export default function ListToolbar({ search, children }: ListToolbarProps) {
  const items = Children.toArray(children)
  const count = items.length
  const isInline = count <= 2

  // Grid cells stretch their button to the full cell width on phones only
  const gridClass = `grid ${gridColumns(count)} gap-2 [&>*]:w-full [&>div>button]:w-full`

  return (
    <div className={`flex w-full gap-3 ${isInline ? 'flex-row items-stretch' : 'flex-col md:flex-row md:flex-wrap md:items-stretch'}`}>
      <div className="flex min-w-0 flex-1 md:min-w-[220px]">{search}</div>
      {count > 0 && (
        <div
          className={`${isInline ? 'flex items-stretch gap-2' : gridClass} md:flex md:max-w-full md:flex-wrap md:items-stretch md:gap-3 md:[&>*]:w-auto md:[&>*]:shrink-0 md:[&>div>button]:w-auto`}
        >
          {items}
        </div>
      )}
    </div>
  )
}

type ToolbarSearchProps = {
  value: string
  onChange: (value: string) => void
  placeholder: string
  /** "compact": smaller grey box used inside popups */
  size?: 'default' | 'compact'
}

export function ToolbarSearch({ value, onChange, placeholder, size = 'default' }: ToolbarSearchProps) {
  const isCompact = size === 'compact'
  return (
    <div
      className={`flex w-full items-center gap-2 border ${
        isCompact ? 'rounded-[10px] border-[#f0f1f5] bg-[#f7f8fc] px-3 py-2' : 'rounded-xl border-[#e9e9ea] bg-white p-3'
      }`}
    >
      <DynamicLucideIcon name="search" size={isCompact ? 20 : 18} className="shrink-0 text-[#8f99a7]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`w-full min-w-0 bg-transparent text-[#20242d] placeholder:text-[#8f99a7] focus:outline-none ${isCompact ? 'text-[13px]' : 'text-sm'}`}
      />
    </div>
  )
}

type ToolbarExportButtonProps = {
  onClick: () => void
  disabled?: boolean
}

/** "Export" with a download icon; icon only on phones */
export function ToolbarExportButton({ onClick, disabled = false }: ToolbarExportButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Export"
      title="Export"
      className="flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-3 py-2 text-sm font-semibold whitespace-nowrap text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-50 md:min-h-0 md:px-4"
    >
      <DynamicLucideIcon name="download" size={18} />
      <span className="hidden md:inline">Export</span>
    </button>
  )
}
