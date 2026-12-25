import TextField from '@mui/material/TextField'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import type { PublishTime } from './publishTime'
import { ChipButton } from './PublishFields'

type PublishTimeFieldProps = {
  value: PublishTime
  onChange: (value: PublishTime) => void
  /** What "as soon as possible" means in this form */
  nowLabel: string
}

/** Waktu Tayang of a content without a schedule */
export default function PublishTimeField({ value, onChange, nowLabel }: PublishTimeFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel required hint="Jam dalam WIB.">
        Waktu Tayang
      </FieldLabel>
      <div className="flex w-full flex-wrap gap-2">
        <ChipButton selected={!value.later} onClick={() => onChange({ ...value, later: false })}>
          {nowLabel}
        </ChipButton>
        <ChipButton selected={value.later} onClick={() => onChange({ ...value, later: true })}>
          Pilih waktu
        </ChipButton>
      </div>
      {value.later && (
        <TextField
          type="datetime-local"
          value={value.at}
          onChange={(event) => onChange({ ...value, at: event.target.value })}
          sx={{ ...dialogInputSx, maxWidth: '260px' }}
          slotProps={{ htmlInput: { 'aria-label': 'Waktu tayang' } }}
        />
      )}
    </div>
  )
}
