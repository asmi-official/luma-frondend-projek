import TextField from '@mui/material/TextField'
import { Plus, X } from 'lucide-react'
import { SCHEDULE_REPEAT_TYPES, WEEK_DAYS, type ScheduleRepeatType } from '../../pages/pemasaran/types'
import { dialogInputSx } from '../global/inputStyles'
import { ChipButton } from './PublishFields'

const MAX_TIMES = 6

export type ScheduleTime = {
  repeatType: ScheduleRepeatType
  days: number[]
  /** "HH:MM" WIB */
  times: string[]
  startDate: string
  /** empty = runs until it is stopped */
  endDate: string
}

/** When a schedule posts: once, daily or on chosen days, at one or more times, between two dates */
export default function ScheduleTimeField({ value, onChange }: { value: ScheduleTime; onChange: (value: ScheduleTime) => void }) {
  const { repeatType, days, times, startDate, endDate } = value
  const set = (changes: Partial<ScheduleTime>) => onChange({ ...value, ...changes })

  return (
    <>
      <div className="flex w-full flex-wrap gap-2">
        {(Object.keys(SCHEDULE_REPEAT_TYPES) as ScheduleRepeatType[]).map((type) => (
          <ChipButton key={type} selected={repeatType === type} onClick={() => set({ repeatType: type })}>
            {SCHEDULE_REPEAT_TYPES[type]}
          </ChipButton>
        ))}
      </div>
      {repeatType === 'weekly' && (
        <div className="flex w-full flex-wrap gap-2">
          {WEEK_DAYS.map((day) => (
            <ChipButton
              key={day.value}
              selected={days.includes(day.value)}
              onClick={() => set({ days: days.includes(day.value) ? days.filter((item) => item !== day.value) : [...days, day.value] })}
            >
              {day.label}
            </ChipButton>
          ))}
        </div>
      )}
      <div className="flex w-full flex-wrap items-center gap-2">
        {times.map((time, index) => (
          <div key={index} className="flex items-center gap-1">
            <TextField
              type="time"
              value={time}
              onChange={(event) => set({ times: times.map((item, i) => (i === index ? event.target.value : item)) })}
              sx={{ ...dialogInputSx, width: '130px' }}
              aria-label={`Jam tayang ${index + 1}`}
            />
            {times.length > 1 && (
              <button
                type="button"
                onClick={() => set({ times: times.filter((_, i) => i !== index) })}
                aria-label={`Hapus jam ${time}`}
                className="flex size-7 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f5f6f7]"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}
        {times.length < MAX_TIMES && (
          <button
            type="button"
            onClick={() => set({ times: [...times, '12:00'] })}
            className="flex h-10 items-center gap-1 rounded-lg border border-dashed border-[#c7c9ce] px-3 text-sm text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            <Plus size={14} /> Jam
          </button>
        )}
      </div>
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-[#6a7789]">{repeatType === 'once' ? 'Tanggal' : 'Mulai'}</span>
          <TextField type="date" value={startDate} onChange={(event) => set({ startDate: event.target.value })} sx={dialogInputSx} fullWidth />
        </div>
        {repeatType !== 'once' && (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-[#6a7789]">Selesai (opsional)</span>
            <TextField type="date" value={endDate} onChange={(event) => set({ endDate: event.target.value })} sx={dialogInputSx} fullWidth />
          </div>
        )}
      </div>
    </>
  )
}
