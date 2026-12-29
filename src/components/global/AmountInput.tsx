import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { toQuantityText } from '../../utils/quantity'
import { dialogInputSx } from './inputStyles'

/** Two decimals, as the API stores amounts of a document. A dot counts as the comma, because some phones have no other key */
const TYPED_AMOUNT = /^\d{0,9}([.,]\d{0,2})?$/

type AmountInputProps = {
  /** For screen readers */
  label: string
  unit: string
  /** 0 = nothing filled in */
  value: number
  onChange: (value: number) => void
  max?: number
  hasError?: boolean
}

/** An amount with its unit, e.g. 2,5 liter. Mount it again to show a value that was not typed */
export default function AmountInput({ label, unit, value, onChange, max, hasError }: AmountInputProps) {
  const [text, setText] = useState(value === 0 ? '' : toQuantityText(value))

  const handleChange = (typed: string) => {
    if (!TYPED_AMOUNT.test(typed)) return
    const amount = Number(typed.replace(',', '.')) || 0
    const isTooMuch = max !== undefined && amount > max
    setText(isTooMuch ? toQuantityText(max) : typed.replace('.', ','))
    onChange(isTooMuch ? max : amount)
  }

  return (
    <TextField
      value={text}
      onChange={(event) => handleChange(event.target.value)}
      placeholder="0"
      error={hasError}
      fullWidth
      autoComplete="off"
      sx={dialogInputSx}
      slotProps={{
        htmlInput: { inputMode: 'decimal', 'aria-label': label },
        input: { endAdornment: <InputAdornment position="end" disableTypography className="text-[13px] text-[#6a7789]">{unit}</InputAdornment> },
      }}
    />
  )
}
