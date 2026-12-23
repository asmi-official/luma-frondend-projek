import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'

/** Below this many branches the list is short enough to do without a search box */
const SEARCH_FROM = 6

type BranchSwitcherProps = {
  /** Called after another branch is picked */
  onSwitch: () => void
}

/** The "Bisnis" box in the sidebar: moves between the branches the user may manage */
export default function BranchSwitcher({ onSwitch }: BranchSwitcherProps) {
  const { branches, branchId, activeBranch, setBranchId } = useActiveBranch()
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const boxRef = useRef<HTMLDivElement>(null)

  const close = () => {
    setIsOpen(false)
    setSearch('')
  }

  useEffect(() => {
    if (!isOpen) return
    const handleMouseDown = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) close()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const canSwitch = branches.length > 1
  const name = activeBranch?.company_name ?? (canSwitch ? 'Semua Cabang' : '-')
  const note = activeBranch ? (activeBranch.company_cabang ? 'Cabang' : 'Pusat') : canSwitch ? `${branches.length} cabang` : ''

  const keyword = search.trim().toLowerCase()
  const options = [
    // The head office first, then the branches by name
    ...branches.filter((branch) => !branch.company_cabang),
    ...branches.filter((branch) => branch.company_cabang),
  ]
    .map((branch) => ({ id: branch.id as string | null, label: branchLabel(branch) }))
    .filter((option) => option.label.toLowerCase().includes(keyword))
  if (!keyword) options.unshift({ id: null, label: 'Semua Cabang' })

  const handlePick = (id: string | null) => {
    close()
    if (id === branchId) return
    setBranchId(id)
    onSwitch()
  }

  return (
    <div ref={boxRef} className="relative mt-2 w-full">
      <button
        type="button"
        disabled={!canSwitch}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-2 rounded-xl bg-[#f7f8fc] px-3 py-2.5 enabled:hover:bg-[#f0f1f9]"
      >
        <span className="flex min-w-0 flex-col items-start gap-1">
          <span className="text-[11px] font-medium text-[#8f99a7]">Bisnis</span>
          <span className="max-w-full truncate text-[13px] font-semibold text-[#20242d]">{name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[#8f99a7]">
          <span className="text-[11px] font-medium">{note}</span>
          {canSwitch && <ChevronDown size={18} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
        </span>
      </button>

      {isOpen && (
        <div className="absolute inset-x-0 top-full z-10 mt-1 flex flex-col overflow-hidden rounded-xl border border-[#e9e9ea] bg-white shadow-lg">
          {branches.length >= SEARCH_FROM && (
            <div className="border-b border-[#f0f1f5] p-2">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari cabang..."
                aria-label="Cari cabang"
                className="w-full rounded-lg border border-[#e9e9ea] px-3 py-2 text-sm text-[#20242d] placeholder:text-[#8f99a7] focus:border-[#4e5bd6] focus:outline-none"
              />
            </div>
          )}
          <div role="listbox" aria-label="Pilih cabang" className="flex max-h-[280px] flex-col overflow-y-auto p-1">
            {options.length === 0 && <p className="px-3 py-2 text-sm text-[#8f99a7]">Cabang tidak ditemukan</p>}
            {options.map((option) => {
              const isSelected = option.id === branchId
              return (
                <button
                  key={option.id ?? 'all'}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handlePick(option.id)}
                  className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f7f8fc] ${
                    isSelected ? 'font-medium text-[#4e5bd6]' : 'text-[#20242d]'
                  }`}
                >
                  <span className="min-w-0 break-words">{option.label}</span>
                  {isSelected && <Check size={16} className="shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
