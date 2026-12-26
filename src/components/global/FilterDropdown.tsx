import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

export type FilterDropdownOption<T extends string> = {
  value: T
  label: string
}

type FilterDropdownProps<T extends string> = {
  allLabel: string
  options: FilterDropdownOption<T>[]
  value: T | null
  onChange: (value: T | null) => void
  /** When set, a search box is shown above the options. */
  searchPlaceholder?: string
  /** Lucide icon name; below the md breakpoint (phones) the button shows only this icon */
  icon?: string
}

const MENU_WIDTH = 220
const MENU_GAP = 4
const VIEWPORT_MARGIN = 8

export default function FilterDropdown<T extends string>({
  allLabel,
  options,
  value,
  onChange,
  searchPlaceholder,
  icon = 'list-filter',
}: FilterDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((option) => option.value === value)
  const label = selectedOption?.label ?? allLabel
  const keyword = search.trim().toLowerCase()
  const filteredOptions = keyword
    ? options.filter((option) => option.label.toLowerCase().includes(keyword))
    : options

  // The menu lives in a portal with fixed positioning, so a horizontally scrolling toolbar never clips it
  useLayoutEffect(() => {
    if (!isOpen) {
      setPosition(null)
      return
    }

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect()
      if (!rect) return
      const maxLeft = window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN
      setPosition({
        top: rect.bottom + MENU_GAP,
        // Right-aligned to the button like before, but never off-screen on a phone
        left: Math.max(VIEWPORT_MARGIN, Math.min(rect.right - MENU_WIDTH, maxLeft)),
      })
    }

    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setIsOpen(false)
      setSearch('')
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleSelect = (next: T | null) => {
    onChange(next)
    setIsOpen(false)
    setSearch('')
  }

  return (
    <div className="relative flex shrink-0 items-stretch">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={label}
        className={`relative flex h-full min-h-11 items-center justify-center gap-1 rounded-lg border bg-white px-3 py-2 text-sm whitespace-nowrap text-[#4d5057] md:min-h-0 ${
          value !== null ? 'border-[#c9cdf3] md:border-[#ebebeb]' : 'border-[#ebebeb]'
        }`}
      >
        {/* Phones: icon only, with a dot when this filter is in use */}
        <span className="flex items-center md:hidden">
          <DynamicLucideIcon name={icon} size={18} className={value !== null ? 'text-[#4e5bd6]' : 'text-[#6a7789]'} />
        </span>
        {value !== null && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#4e5bd6] md:hidden" />}

        <span className="hidden md:inline">{label}</span>
        <DynamicLucideIcon name="chevron-down" size={16} className="hidden text-[#8f99a7] md:block" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              width: MENU_WIDTH,
              visibility: position ? 'visible' : 'hidden',
            }}
            className="fixed z-[1400] flex flex-col overflow-hidden rounded-xl border border-[#e9e9ea] bg-white shadow-lg"
          >
            {searchPlaceholder && (
              <div className="border-b border-[#f0f1f5] p-2">
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-lg border border-[#e9e9ea] px-3 py-2 text-sm text-[#20242d] placeholder:text-[#8f99a7] focus:border-[#4e5bd6] focus:outline-none"
                />
              </div>
            )}

            <div className="flex max-h-[220px] flex-col overflow-y-auto p-1">
              <button
                type="button"
                onClick={() => handleSelect(null)}
                className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f7f8fc] ${
                  value === null ? 'font-medium text-[#4e5bd6]' : 'text-[#20242d]'
                }`}
              >
                {allLabel}
              </button>

              {filteredOptions.length === 0 && (
                <p className="px-3 py-2 text-sm text-[#8f99a7]">Tidak ada hasil ditemukan</p>
              )}

              {filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f7f8fc] ${
                    value === option.value ? 'font-medium text-[#4e5bd6]' : 'text-[#20242d]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
