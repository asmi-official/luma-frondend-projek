import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { formatNumber, parseRupiah } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import AmountInput from '../global/AmountInput'
import { dialogInputSx } from '../global/inputStyles'

type QuantityFieldProps = { name: string; unit: string; rest: number; value: number; onChange: (quantity: number) => void; restLabel?: string; hasDecimals?: boolean }

/** How much of one product goes along */
export function QuantityField({ name, unit, rest, value, onChange, restLabel = 'sisa', hasDecimals = false }: QuantityFieldProps) {
  return (
    <div className="flex flex-col gap-2 text-[13px] leading-[1.4]">
      <div className="flex justify-between gap-3">
        <span className="min-w-0 font-medium break-words text-[#20242d]">{name}</span>
        <span className="shrink-0 text-[#6a7789]">
          {restLabel} {formatQuantity(rest)} {unit}
        </span>
      </div>
      {hasDecimals ? (
        <AmountInput label={`Jumlah ${name}`} unit={unit} value={value} max={rest} onChange={onChange} />
      ) : (
        <TextField
          value={formatNumber(value)}
          // Never more than what is left
          onChange={(event) => onChange(Math.min(rest, parseRupiah(event.target.value)))}
          fullWidth
          sx={dialogInputSx}
          slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': `Jumlah ${name}` }, input: { endAdornment: <InputAdornment position="end" disableTypography className="text-[13px] text-[#6a7789]">{unit}</InputAdornment> } }}
        />
      )}
    </div>
  )
}
