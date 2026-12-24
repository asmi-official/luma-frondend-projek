import { useState } from 'react'
import CheckIcon from '../../icon/CheckIcon'
import { ToolbarSearch } from './ListToolbar'

type CheckboxListProps = {
  options: { id: string; label: string }[]
  /** What one option is, in lower case, e.g. "cabang" */
  itemLabel: string
  value: string[]
  onChange: (ids: string[]) => void
}

/** From this many options on the list gets a search box */
const SEARCH_FROM = 6

/** Tick one or more options. A long list scrolls inside its own box and can be searched. */
export default function CheckboxList({ options, itemLabel, value, onChange }: CheckboxListProps) {
  const [search, setSearch] = useState('')
  const keyword = search.trim().toLowerCase()
  const shown = options.filter((option) => option.label.toLowerCase().includes(keyword))
  const shownIds = shown.map((option) => option.id)
  const allPicked = shownIds.every((id) => value.includes(id))

  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])
  // Only touches what the search shows, so earlier ticks survive
  const toggleShown = () => {
    const others = value.filter((id) => !shownIds.includes(id))
    onChange(allPicked ? others : [...others, ...shownIds])
  }

  return (
    <div className="flex w-full flex-col gap-2">
      {options.length >= SEARCH_FROM && (
        // Enter would otherwise submit the form around it
        <div onKeyDown={(event) => event.key === 'Enter' && event.target instanceof HTMLInputElement && event.preventDefault()}>
          <ToolbarSearch size="compact" value={search} onChange={setSearch} placeholder={`Cari ${itemLabel}...`} />
        </div>
      )}
      <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#e9e9ea]">
        {shown.length > 1 && (
          <div className="border-b border-[#e9e9ea]">
            <CheckRow
              label={keyword ? `Pilih ${shown.length} hasil pencarian` : `Pilih semua ${itemLabel}`}
              checked={allPicked}
              onToggle={toggleShown}
            />
          </div>
        )}
        <div className="flex max-h-[242px] w-full flex-col overflow-y-auto overscroll-contain">
          {shown.map((option) => (
            <CheckRow key={option.id} label={option.label} checked={value.includes(option.id)} onToggle={() => toggle(option.id)} />
          ))}
          {shown.length === 0 && (
            <p className="px-4 py-5 text-center text-sm text-[#8f99a7]">Tidak ada {itemLabel} yang cocok</p>
          )}
        </div>
      </div>
      {options.length >= SEARCH_FROM && (
        <p className="text-xs text-[#6a7789]">
          {value.length} dari {options.length} {itemLabel} dipilih
        </p>
      )}
    </div>
  )
}

function CheckRow({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex min-h-11 w-full shrink-0 items-center gap-3 border-b border-[#f0f1f5] px-4 py-2.5 text-left last:border-b-0 ${
        checked ? 'bg-[#f6f7fe]' : 'bg-white hover:bg-[#fafafb]'
      }`}
    >
      <span
        className={`flex size-4 shrink-0 items-center justify-center rounded ${
          checked ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'
        }`}
      >
        {checked && <CheckIcon size={11} />}
      </span>
      <span className="min-w-0 text-sm break-words text-[#20242d]">{label}</span>
    </button>
  )
}
