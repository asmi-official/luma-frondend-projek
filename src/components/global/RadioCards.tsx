type RadioCardsProps<T extends string> = {
  options: { value: T; title: string; description: string }[]
  /** Null while nothing is picked */
  value: T | null
  onChange: (value: T) => void
}

/** Pick one of a few options, each a card with a short explanation; stacked on phones */
export default function RadioCards<T extends string>({ options, value, onChange }: RadioCardsProps<T>) {
  return (
    <div role="radiogroup" className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:gap-3">
      {options.map((option) => {
        const checked = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option.value)}
            className={`flex min-w-0 items-start gap-2 rounded-xl border px-4 py-3 text-left sm:flex-1 ${
              checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
            }`}
          >
            <span
              className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border bg-white ${
                checked ? 'border-[#4e5bd6]' : 'border-[#cbced2]'
              }`}
            >
              {checked && <span className="size-1.5 rounded-full bg-[#4a54c4]" />}
            </span>
            <span className="flex min-w-0 flex-col leading-[1.4]">
              <span className="text-sm font-medium text-[#20242d]">{option.title}</span>
              <span className="text-xs text-[#8f99a7]">{option.description}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
