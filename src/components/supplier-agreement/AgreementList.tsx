import type { ReactNode } from 'react'
import type { Agreement } from '../../api/supplierAgreement'
import { formatShortMonthDate } from '../../utils/date'
import { ClaimTypePill } from '../claim/ClaimTypePill'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { agreementPills, canClaim, formatClaimable } from './agreementText'

const HEADERS = ['Kesepakatan', 'Tipe', 'Supplier', 'Sampai', 'Bisa Ditagih', 'Status', '']

const Pills = ({ agreement }: { agreement: Agreement }) => agreementPills(agreement).map(({ label, tone }) => <StatusPill key={label} tone={tone}>{label}</StatusPill>)
const supplierOf = ({ supplier_name }: Agreement) => supplier_name ?? 'Ditanggung sendiri'

type AgreementListProps = { agreements: Agreement[]; message: ReactNode; onView: (agreement: Agreement) => void; onClaim: (agreement: Agreement) => void }

/** Promos, bonuses, prices and costs together: what a debit note can be based on */
export function AgreementList({ agreements, message, onView, onClaim }: AgreementListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={agreements.map((agreement) => (
        <RecordCard
          key={agreement.id}
          title={agreement.name}
          subtitle={`${agreement.no}, ${supplierOf(agreement)}`}
          badges={<><ClaimTypePill type={agreement.type} /><Pills agreement={agreement} /></>}
          onView={() => onView(agreement)}
          fields={[
            { label: 'Bisa ditagih', value: formatClaimable(agreement) },
            { label: 'Sampai', value: formatShortMonthDate(agreement.ends_on) },
          ]}
        />
      ))}
    >
      <table className="w-full text-left text-[13px] leading-[1.4]">
        <thead className="border-b border-[#ebedf1] bg-[#fafafb] text-xs text-[#797c81]">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} className="px-4 py-3 font-medium whitespace-nowrap">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {agreements.map((agreement) => (
            <tr key={agreement.id} className="h-[60px] text-[#20242d] even:bg-[#fafafb]">
              <td className="px-4 py-2">
                <button type="button" onClick={() => onView(agreement)} className="text-left font-semibold break-words text-[#4e5bd6] hover:underline">{agreement.name}</button>
                <span className="block text-xs whitespace-nowrap text-[#6a7789]">{agreement.no}</span>
              </td>
              <td className="px-4"><ClaimTypePill type={agreement.type} /></td>
              <td className="px-4">{supplierOf(agreement)}</td>
              <td className="px-4 whitespace-nowrap">{formatShortMonthDate(agreement.ends_on)}</td>
              <td className="px-4 font-semibold whitespace-nowrap">{formatClaimable(agreement)}</td>
              <td className="px-4 py-2"><span className="flex flex-wrap gap-1.5"><Pills agreement={agreement} /></span></td>
              <td className="px-4 text-right">
                {canClaim(agreement) && <button type="button" onClick={() => onClaim(agreement)} className="font-semibold text-[#4e5bd6] hover:underline">Tagih</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
