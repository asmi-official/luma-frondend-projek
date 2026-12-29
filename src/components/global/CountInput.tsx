import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { formatRupiah, parseRupiah } from '../../utils/currency'
import { dialogInputSx } from './inputStyles'

type CountInputProps = {
  /** For screen readers */
  label: string
  unit: string
  /** 0 = nothing filled in */
  value: number
  onChange: (value: number) => void
  max?: number
  hasError?: boolean
}

/** A whole number with its unit, e.g. 1.000 botol */
export default function CountInput({ label, unit, value, onChange, max = Number.MAX_SAFE_INTEGER, hasError }: CountInputProps) {
  return (
    <TextField
      value={formatRupiah(value)}
      onChange={(event) => onChange(Math.min(max, parseRupiah(event.target.value)))}
      placeholder="0"
      error={hasError}
      fullWidth
      autoComplete="off"
      sx={dialogInputSx}
      slotProps={{
        htmlInput: { inputMode: 'numeric', 'aria-label': label },
        input: { endAdornment: <InputAdornment position="end" disableTypography className="text-[13px] text-[#6a7789]">{unit}</InputAdornment> },
      }}
    />
  )
}
