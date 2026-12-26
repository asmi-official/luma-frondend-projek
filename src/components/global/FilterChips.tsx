export type FilterChipOption = {
  value: string
  label: string
}

type FilterChipsProps = {
  options: FilterChipOption[]
  /** null = the "all" chip */
  value: string | null
  onChange: (value: string | null) => void
  /** Label of the first chip, which clears the filter */
  allLabel?: string
}

/** One-choice filter chips ("Semua / Kopi / Non Kopi / ..."); scroll sideways when there are many */
export default function FilterChips({ options, value, onChange, allLabel = 'Semua' }: FilterChipsProps) {
  const chips = [{ value: null, label: allLabel }, ...options]

  return (
    <div className="flex w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {chips.map((chip) => {
        const isActive = chip.value === value
        return (
          <button
            key={chip.value ?? 'all'}
            type="button"
            onClick={() => onChange(chip.value)}
            aria-pressed={isActive}
            className={`shrink-0 rounded-[10px] border px-4 py-2 text-[13px] leading-[19.5px] whitespace-nowrap ${
              isActive
                ? 'border-[#4e5bd6] bg-[#4e5bd6] font-semibold text-white shadow-[0_2px_4px_#4e5bd62e]'
                : 'border-[#eceef0] bg-white text-[#4d5057] hover:bg-[#f7f8fc]'
            }`}
          >
            {chip.label}
          </button>
        )
      })}
    </div>
  )
}
