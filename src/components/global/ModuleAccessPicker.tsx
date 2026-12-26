import type { ApiAccessLevel, ApiModule } from '../../api/apiKeys'
import SegmentedChoice from './SegmentedChoice'

type ModuleAccessPickerProps = {
  modules: ApiModule[]
  value: Record<string, ApiAccessLevel>
  onChange: (value: Record<string, ApiAccessLevel>) => void
  /** Reading is open for everything, so only changing can be chosen (Luma MCP) */
  isAlwaysReadable?: boolean
}

const NONE = { value: 'none', label: 'Tidak' } as const
const READ = { value: 'read', label: 'Baca' } as const
const WRITE = { value: 'write', label: 'Baca & ubah' } as const

/** What the key may do with each part of the data; everything starts closed */
export default function ModuleAccessPicker({ modules, value, onChange, isAlwaysReadable = false }: ModuleAccessPickerProps) {
  const setLevel = (key: string, level: ApiAccessLevel | 'none') => {
    const { [key]: _previous, ...others } = value
    onChange(level === 'none' ? others : { ...others, [key]: level })
  }

  const optionsFor = (writable: boolean) => [...(isAlwaysReadable ? [] : [NONE]), READ, ...(writable ? [WRITE] : [])]

  return (
    <ul className="flex w-full flex-col divide-y divide-[#f0f1f5] rounded-xl border border-[#e9e9ea] px-3">
      {modules.map(({ key, label, writable }) => (
        <li key={key} className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span className="text-sm text-[#20242d]">{label}</span>
          <SegmentedChoice
            label={`Izin ${label}`}
            options={optionsFor(writable)}
            value={value[key] ?? (isAlwaysReadable ? 'read' : 'none')}
            onChange={(level) => setLevel(key, level)}
          />
        </li>
      ))}
    </ul>
  )
}
