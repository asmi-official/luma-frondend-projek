import TextField from '@mui/material/TextField'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'

type ReasonFieldProps = { value: string; onChange: (reason: string) => void; placeholder: string; error?: string }

/** Both sides read it on the document */
export function ReasonField({ value, onChange, placeholder, error }: ReasonFieldProps) {
  return (
    <LabeledField label="Alasan" error={error}>
      <TextField
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        error={Boolean(error)}
        fullWidth
        sx={dialogInputSx}
        slotProps={{ htmlInput: { maxLength: 200, 'aria-label': 'Alasan' } }}
      />
    </LabeledField>
  )
}
