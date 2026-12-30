import type { ReactNode } from 'react'
import type { TradePromo } from '../../api/tradePromo'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import { PromoPills } from './PromoPills'
import { describeBudget, formatBenefit, formatPeriod } from './promoText'

const HEADERS = ['Promo', 'Ditanggung', 'Untuk Customer', 'Berlaku', 'Limit', 'Sisa Limit', 'Status']

const funderOf = ({ funded_by, supplier_name }: TradePromo) => (funded_by === 'self' ? 'Kita sendiri' : supplier_name)
const describeRest = (promo: TradePromo) => (promo.used.rest === null ? 'Tanpa batas' : formatBenefit(promo, promo.used.rest))

type PromoListProps = { promos: TradePromo[]; message: ReactNode; onView: (promo: TradePromo) => void }

export function PromoList({ promos, message, onView }: PromoListProps) {
  return (
    <ResponsiveList
      message={message}
      cards={promos.map((promo) => (
        <RecordCard
          key={promo.id}
          title={promo.name}
          subtitle={promo.promo_no}
          badges={<PromoPills promo={promo} />}
          onView={() => onView(promo)}
          fields={[
            { label: 'Ditanggung', value: funderOf(promo) },
            { label: 'Untuk customer', value: promo.benefit },
            { label: 'Berlaku', value: formatPeriod(promo.starts_on, promo.ends_on) },
            { label: 'Sisa limit', value: describeRest(promo) },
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
          {promos.map((promo) => (
            <tr key={promo.id} className="h-[60px] text-[#20242d] even:bg-[#fafafb]">
              <td className="px-4 py-2">
                <button type="button" onClick={() => onView(promo)} className="text-left font-semibold break-words text-[#4e5bd6] hover:underline">{promo.name}</button>
                <span className="block text-xs whitespace-nowrap text-[#6a7789]">{promo.promo_no}</span>
              </td>
              <td className="px-4">{funderOf(promo)}</td>
              <td className="px-4">{promo.benefit}</td>
              <td className="px-4 whitespace-nowrap">{formatPeriod(promo.starts_on, promo.ends_on)}</td>
              <td className="px-4 whitespace-nowrap">{describeBudget(promo)}</td>
              <td className="px-4 font-semibold whitespace-nowrap">{describeRest(promo)}</td>
              <td className="px-4 py-2"><span className="flex flex-wrap gap-1.5"><PromoPills promo={promo} /></span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResponsiveList>
  )
}
