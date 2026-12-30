import type { ReactNode } from 'react'
import { describePacked, formatPacked } from '../../utils/pack'
import LabeledField from '../global/LabeledField'
import PackedInput from '../global/PackedInput'
import SegmentedChoice from '../global/SegmentedChoice'
import StatusPill from '../global/StatusPill'
import { lostOf, withReceived, type Outcome, type Outcomes, type SentLine } from './handover'

/** receipt = what the customer received; cancel = the goods never arrived, so only what came back counts */
type OutcomeKind = 'receipt' | 'cancel'

const COPY = {
  receipt: { question: 'Semua barang diterima?', all: 'Ya, semua', part: 'Ada yang kurang', missing: 'Kurang' },
  cancel: { question: 'Barangnya kembali ke gudang?', all: 'Semua kembali', part: 'Ada yang tidak', missing: 'Tidak Kembali' },
}

type OutcomeFieldsProps = {
  kind: OutcomeKind
  lines: SentLine[]
  /** Null while everything went as planned, so nothing has to be typed */
  value: Outcomes | null
  /** What to start with once something is missing */
  initial: Outcomes
  onChange: (value: Outcomes | null) => void
}

/** What became of the goods of a delivery: one tap when all is well, amounts per product when it is not */
export function OutcomeFields({ kind, lines, value, initial, onChange }: OutcomeFieldsProps) {
  const { question, all, part } = COPY[kind]
  return (
    <>
      <LabeledField label={question}>
        <SegmentedChoice
          label={question}
          options={[{ value: 'all', label: all }, { value: 'part', label: part }]}
          value={value ? 'part' : 'all'}
          onChange={(choice) => onChange(choice === 'all' ? null : (value ?? initial))}
        />
      </LabeledField>
      {value ? (
        lines.map((line) => <OutcomeLine key={line.id} kind={kind} line={line} value={value[line.id]} onChange={(outcome) => onChange({ ...value, [line.id]: outcome })} />)
      ) : (
        <SentGoods lines={lines} />
      )}
    </>
  )
}

const SentGoods = ({ lines }: { lines: SentLine[] }) => (
  <ul className="flex flex-col gap-2 rounded-xl border border-[#ebedf1] px-4 py-3 text-[13px] leading-[1.5]">
    {lines.map(({ id, name, sent, ...line }) => (
      <li key={id} className="flex justify-between gap-3">
        <span className="min-w-0 break-words text-[#6a7789]">{name}</span>
        <span className="shrink-0 font-semibold text-[#20242d]">
          {formatPacked({ ...line, quantity: sent })}
        </span>
      </li>
    ))}
  </ul>
)

function OutcomeLine({ kind, line, value, onChange }: { kind: OutcomeKind; line: SentLine; value: Outcome; onChange: (value: Outcome) => void }) {
  const { name, unit, pack_unit, pack_size, sent, hasStock } = line
  const goods = { unit, pack_unit, pack_size }
  const lost = lostOf(line, value)
  const missing = kind === 'receipt' ? sent - value.received : lost
  const canReturn = hasStock && (kind === 'cancel' || missing > 0)

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 leading-[1.5]">
          <p className="text-sm font-semibold break-words text-[#20242d]">{name}</p>
          <Small>Dikirim {describePacked({ ...goods, quantity: sent })}</Small>
        </div>
        <StatusPill tone={missing > 0 ? 'amber' : 'green'}>{missing > 0 ? `${COPY[kind].missing} ${formatPacked({ ...goods, quantity: missing })}` : 'Lengkap'}</StatusPill>
      </div>
      {kind === 'receipt' && (
        <LabeledField label="Diterima customer">
          <PackedInput label={`Diterima ${name}`} {...goods} value={value.received} max={sent} onChange={(received) => onChange(withReceived(line, value, received))} />
        </LabeledField>
      )}
      {canReturn && (
        <LabeledField label="Kembali ke gudang, masih bagus">
          <PackedInput label={`Kembali ${name}`} {...goods} value={value.returned} max={sent - value.received} onChange={(returned) => onChange({ ...value, returned })} />
        </LabeledField>
      )}
      {canReturn && lost > 0 && (
        <Small>
          {formatPacked({ ...goods, quantity: lost })} tidak kembali atau rusak, jadi tidak masuk stok.
        </Small>
      )}
      {kind === 'receipt' && !hasStock && missing > 0 && <Small>Produk ini tidak memakai stok, jadi tidak ada stok yang bertambah.</Small>}
    </div>
  )
}

const Small = ({ children }: { children: ReactNode }) => <p className="text-xs leading-[1.5] text-[#6a7789]">{children}</p>
