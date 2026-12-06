import { X } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'

type TagInputProps = {
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  /** e.g. "#" for hashtags: added to each new item that does not start with it */
  prefix?: string
  max?: number
}

/**
 * A list of short texts typed one by one: Enter or a comma adds the item, Backspace on an empty field
 * removes the last one. Text still in the field is added when the field loses focus, so nothing typed is lost.
 */
export default function TagInput({ value, onChange, placeholder, prefix, max = 30 }: TagInputProps) {
  const [draft, setDraft] = useState('')

  const add = (raw: string) => {
    const items = raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => (prefix && !item.startsWith(prefix) ? `${prefix}${item}` : item))
    const next = [...value]
    for (const item of items) {
      if (next.length >= max) break
      if (!next.some((existing) => existing.toLowerCase() === item.toLowerCase())) next.push(item)
    }
    if (next.length !== value.length) onChange(next)
    setDraft('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      add(draft)
    } else if (event.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="flex min-h-[46px] w-full flex-wrap items-center gap-2 rounded-xl border border-[#e9e9ea] bg-white px-3 py-2 focus-within:border-[#4e5bd6] hover:border-[#c7c9ce] focus-within:hover:border-[#4e5bd6]">
      {value.map((item) => (
        <span
          key={item}
          className="flex max-w-full items-center gap-1 rounded-lg border border-[#d3dcf3] bg-[#f7f8fc] py-1 pr-1 pl-2 text-xs leading-[1.4] text-[#20242d]"
        >
          <span className="truncate">{item}</span>
          <button
            type="button"
            onClick={() => onChange(value.filter((existing) => existing !== item))}
            aria-label={`Hapus ${item}`}
            className="flex size-4 shrink-0 items-center justify-center rounded text-[#6a7789] hover:bg-[#e3e7f5]"
          >
            <X size={12} />
          </button>
        </span>
      ))}
      {value.length < max && (
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => draft.trim() && add(draft)}
          placeholder={value.length === 0 ? placeholder : 'Tambah lagi...'}
          className="min-w-[120px] flex-1 border-none bg-transparent py-1 text-sm leading-[1.4] text-[#20242d] outline-none placeholder:text-[#8f99a7]"
        />
      )}
    </div>
  )
}
