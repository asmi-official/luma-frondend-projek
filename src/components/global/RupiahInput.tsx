import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { formatNumber, parseRupiah } from '../../utils/currency'
import { dialogInputSx } from './inputStyles'

type RupiahInputProps = {
  /** For screen readers */
  label: string
  /** null = nothing typed yet, which is not the same as Rp 0 */
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
  autoFocus?: boolean
  hasError?: boolean
  /** Less padding, for narrow panels */
  isCompact?: boolean
}

/** Whole rupiah with thousand separators while typing */
export default function RupiahInput({ label, value, onChange, placeholder, autoFocus, hasError, isCompact }: RupiahInputProps) {
  return (
    <TextField
      value={value === null ? '' : formatNumber(value)}
      onChange={({ target }) => onChange(/\d/.test(target.value) ? parseRupiah(target.value) : null)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      error={hasError}
      fullWidth
      autoComplete="off"
      sx={isCompact ? { ...dialogInputSx, '& .MuiOutlinedInput-input': { padding: '8px 12px 8px 0', height: 'auto' } } : dialogInputSx}
      slotProps={{
        // 12 digits is what the API can hold
        htmlInput: { inputMode: 'numeric', 'aria-label': label, maxLength: 15 },
        input: { startAdornment: <InputAdornment position="start" disableTypography className="text-sm text-[#8f99a7]">Rp</InputAdornment> },
      }}
    />
  )
}
