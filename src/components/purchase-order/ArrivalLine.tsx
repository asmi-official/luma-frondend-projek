import TextField from '@mui/material/TextField'
import { formatPacked } from '../../utils/pack'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import PackedInput from '../global/PackedInput'
import SegmentedChoice from '../global/SegmentedChoice'
import StatusPill from '../global/StatusPill'
import { splitArrival, type ArrivedLine, type ExpectedGoods } from './arrival'

type ArrivalLineProps = {
  goods: ExpectedGoods
  value: ArrivedLine
  onChange: (value: ArrivedLine) => void
  /** Whether some can be refused, or more can come than was ordered */
  isFlexible: boolean
}

/** One material that arrived. Refusing a part of it stays behind a link, because most arrivals are fine */
export function ArrivalLine({ goods, value, onChange, isFlexible }: ArrivalLineProps) {
  const { name, unit, pack_unit, pack_size, note, rest } = goods
  const { over } = splitArrival(goods, value)
  const change = (part: Partial<ArrivedLine>) => onChange({ ...value, ...part })

  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5">
      <div className="flex items-start justify-between gap-3 text-[13px] leading-[1.5]">
        <div className="min-w-0">
          <p className="text-sm font-semibold break-words text-[#20242d]">{name}</p>
          <p className="text-xs text-[#6a7789]">{note}</p>
        </div>
        <LinePill goods={goods} value={value} />
      </div>
      <div className={`flex gap-3 ${pack_unit ? 'flex-col' : ''}`}>
        <LabeledField label="Jumlah datang">
          <PackedInput hasDecimals label={`Jumlah datang ${name}`} unit={unit} pack_unit={pack_unit} pack_size={pack_size} value={value.arrived} max={isFlexible ? undefined : rest} onChange={(arrived) => change({ arrived })} />
        </LabeledField>
        {value.rejected !== null && (
          <LabeledField label="Ditolak">
            <PackedInput hasDecimals label={`Ditolak ${name}`} unit={unit} pack_unit={pack_unit} pack_size={pack_size} value={value.rejected} onChange={(rejected) => change({ rejected })} hasError={value.rejected > value.arrived} />
          </LabeledField>
        )}
      </div>
      {isFlexible && (
        <button type="button" onClick={() => change({ rejected: value.rejected === null ? 0 : null, reason: '' })} className="-my-1 h-8 self-start text-[13px] font-semibold text-[#4e5bd6]">
          {value.rejected === null ? 'Ada yang ditolak?' : 'Tidak ada yang ditolak'}
        </button>
      )}
      {value.rejected !== null && value.rejected > 0 && (
        <LabeledField label="Alasan ditolak">
          <TextField
            value={value.reason}
            onChange={(event) => change({ reason: event.target.value })}
            placeholder="Contoh: leher botol retak"
            fullWidth
            sx={dialogInputSx}
            slotProps={{ htmlInput: { maxLength: 200, 'aria-label': `Alasan ditolak ${name}` } }}
          />
        </LabeledField>
      )}
      {over > 0 && (
        <LabeledField label={`Yang lebih ${formatPacked({ ...goods, quantity: over })}`} hint="Mau dibeli? Pilih Dikembalikan, lalu buat PO baru supaya ada harganya.">
          <SegmentedChoice
            label={`Yang lebih dari ${name}`}
            options={[{ value: 'return', label: 'Dikembalikan' }, { value: 'bonus', label: 'Bonus gratis' }]}
            value={value.extra}
            onChange={(extra) => change({ extra })}
          />
        </LabeledField>
      )}
    </div>
  )
}

function LinePill({ goods, value }: Pick<ArrivalLineProps, 'goods' | 'value'>) {
  const { missing, over } = splitArrival(goods, value)
  const amount = (quantity: number) => formatPacked({ ...goods, quantity })
  if (value.rejected) return <StatusPill tone="amber">Ditolak {amount(value.rejected)}</StatusPill>
  if (over > 0) return <StatusPill tone="purple">Lebih {amount(over)}</StatusPill>
  return <StatusPill tone={missing > 0 ? 'amber' : 'green'}>{missing > 0 ? `Kurang ${amount(missing)}` : 'Lengkap'}</StatusPill>
}
