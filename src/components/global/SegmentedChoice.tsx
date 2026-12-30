type SegmentedChoiceProps<T extends string> = {
  /** What is being chosen, for screen readers */
  label: string
  options: { value: T; label: string; isDisabled?: boolean }[]
  /** Null while nothing is picked */
  value: T | null
  onChange: (value: T) => void
}

/** A few short options in one row, one of them picked */
export default function SegmentedChoice<T extends string>({ label, options, value, onChange }: SegmentedChoiceProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex shrink-0 rounded-lg bg-[#f1f2f6] p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          disabled={option.isDisabled}
          onClick={() => onChange(option.value)}
          className={`h-8 flex-1 rounded-md px-3 text-xs font-medium whitespace-nowrap ${
            option.value === value ? 'bg-white text-[#4e5bd6] shadow-sm' : 'text-[#6a7789] enabled:hover:text-[#20242d] disabled:cursor-not-allowed disabled:text-[#b0b7c3]'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
