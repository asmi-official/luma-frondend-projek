import Popover from '@mui/material/Popover'
import { ChevronDown } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { getPeriodLabel, PERIOD_OPTIONS, toIsoDate, type PeriodKey, type PeriodSelection } from '../../utils/period'
import DateTimeInput from './DateTimeInput'

type PeriodDropdownProps = {
  value: PeriodSelection
  onChange: (value: PeriodSelection) => void
}

const formatDateLabel = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

/**
 * "Hari Ini / 7 Hari Terakhir / ... / Rentang Tanggal" picker. Preset periods apply at once;
 * "Rentang Tanggal" shows Dari / Sampai fields and applies on "Terapkan".
 */
export default function PeriodDropdown({ value, onChange }: PeriodDropdownProps) {
  // The button the menu hangs from; set while the menu is open
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const isOpen = Boolean(anchorEl)
  const close = () => setAnchorEl(null)
  // The highlighted option while the menu is open; "custom" waits for Terapkan
  const [draftKey, setDraftKey] = useState<PeriodKey>(value.key)
  const [from, setFrom] = useState(value.from ?? '')
  const [to, setTo] = useState(value.to ?? '')

  const today = toIsoDate(new Date())
  const isRangeValid = Boolean(from && to && from <= to)

  const open = (event: MouseEvent<HTMLButtonElement>) => {
    setDraftKey(value.key)
    setFrom(value.from ?? '')
    setTo(value.to ?? '')
    setAnchorEl(event.currentTarget)
  }

  const pick = (key: PeriodKey) => {
    setDraftKey(key)
    if (key === 'custom') return
    onChange({ key })
    close()
  }

  const applyRange = () => {
    if (!isRangeValid) return
    onChange({ key: 'custom', from, to })
    close()
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex shrink-0 items-center gap-1 rounded-lg border border-[#dadde1] bg-[#fdfeff] px-3 py-2 text-[13px] leading-[1.3] font-medium whitespace-nowrap text-[#20242d] hover:bg-[#f7f8fc]"
      >
        {getPeriodLabel(value)}
        <ChevronDown size={18} className="text-[#6a7789]" />
      </button>

      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: { sx: { mt: '4px', width: '210px', borderRadius: '8px', border: '1px solid #eceef0', boxShadow: '0 8px 24px #20242d14' } },
        }}
      >
        <div role="listbox" aria-label="Periode" className="flex flex-col gap-1 bg-[#fdfeff] px-2 py-3">
          {PERIOD_OPTIONS.map((option) => {
            const isActive = option.key === draftKey
            return (
              <button
                key={option.key}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => pick(option.key)}
                className={`rounded-lg px-3 py-1 text-left text-[12.5px] leading-5 ${
                  isActive ? 'bg-[#f6f8ff] text-[#4e5bd6]' : 'text-[#20242d] hover:bg-[#f7f8fc]'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        {draftKey === 'custom' && (
          <div className="flex flex-col gap-2.5 border-t border-[#f0f1f5] bg-[#fafbfc] px-2 py-3">
            <label className="flex flex-col gap-2 text-sm leading-[1.4] font-medium text-[#8f99a7]">
              Dari
              <DateTimeInput type="date" value={from} onChange={setFrom} max={to || today} placeholder="Pilih tanggal" formatValue={formatDateLabel} />
            </label>
            <label className="flex flex-col gap-2 text-sm leading-[1.4] font-medium text-[#8f99a7]">
              Sampai
              <DateTimeInput type="date" value={to} onChange={setTo} min={from || undefined} max={today} placeholder="Pilih tanggal" formatValue={formatDateLabel} />
            </label>
            <button
              type="button"
              onClick={applyRange}
              disabled={!isRangeValid}
              className="h-9 rounded-xl bg-[#4e5bd6] text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Terapkan
            </button>
          </div>
        )}
      </Popover>
    </>
  )
}
