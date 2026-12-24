import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Search } from 'lucide-react'
import { dialogInputSx } from '../../global/inputStyles'
import { ALL_CATEGORIES } from './useScheduleFilters'

/** Status chips with the number of rows behind each of them */
export function CountChips<T extends string>({
  options,
  value,
  counts,
  onChange,
}: {
  options: { key: T; label: string }[]
  value: T
  counts: Record<T, number>
  onChange: (key: T) => void
}) {
  return (
    <div className="flex w-full gap-2 overflow-x-auto [scrollbar-width:none]">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
            value === option.key
              ? 'border-[#4e5bd6] bg-[#f6f7fe] font-medium text-[#4e5bd6]'
              : 'border-[#e9e9ea] bg-white text-[#6a7789] hover:border-[#c7c9ce]'
          }`}
        >
          {option.label}
          <span className={option.key === 'failed' && counts[option.key] > 0 ? 'font-semibold text-[#c83e50]' : ''}>{counts[option.key]}</span>
        </button>
      ))}
    </div>
  )
}

export function NoMatch({ label, onReset }: { label: string; onReset?: () => void }) {
  return (
    <div className="flex w-full flex-col items-center gap-2 py-6 text-center">
      <p className="text-sm text-[#8f99a7]">{label}</p>
      {onReset && (
        <button type="button" onClick={onReset} className="text-sm font-medium text-[#4e5bd6] hover:underline">
          Hapus filter
        </button>
      )}
    </div>
  )
}

/** Search box + category picker shared by both tabs */
export function FilterBar({
  search,
  onSearch,
  searchPlaceholder,
  category,
  onCategory,
  categories,
}: {
  search: string
  onSearch: (value: string) => void
  searchPlaceholder: string
  category: string
  onCategory: (value: string) => void
  categories: { id: string; value_param: string }[]
}) {
  return (
    <div className="flex w-full flex-col gap-2 sm:flex-row">
      <TextField
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        placeholder={searchPlaceholder}
        size="small"
        sx={{ ...dialogInputSx, flex: 1 }}
        slotProps={{ input: { startAdornment: <Search size={16} className="mr-2 shrink-0 text-[#8f99a7]" /> } }}
      />
      <TextField select value={category} onChange={(event) => onCategory(event.target.value)} size="small" sx={{ ...dialogInputSx, minWidth: 200 }}>
        <MenuItem value={ALL_CATEGORIES}>Semua kategori</MenuItem>
        {categories.map((item) => (
          <MenuItem key={item.id} value={item.id}>
            {item.value_param}
          </MenuItem>
        ))}
      </TextField>
    </div>
  )
}
