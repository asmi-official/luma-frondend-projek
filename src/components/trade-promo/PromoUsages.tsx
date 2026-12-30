import type { PromoUsage, TradePromo } from '../../api/tradePromo'
import { formatQuantity } from '../../utils/quantity'
import RecordCard from '../global/RecordCard'
import ResponsiveList from '../global/ResponsiveList'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { CLAIM_STATE, formatBenefit, usedBenefit } from './promoText'

function UsagePill({ usage }: { usage: PromoUsage }) {
  const { label, tone } = CLAIM_STATE[usage.claim.state]
  return <StatusPill tone={tone}>{label}</StatusPill>
}

/** Every Sales Order that used the promo, and how far its goods are */
export function PromoUsages({ promo, usages }: { promo: TradePromo; usages: PromoUsage[] }) {
  const boughtUnit = promo.products[0].unit
  const headers = ['Sales Order', 'Customer', 'Tanggal', 'Dibeli', promo.form === 'goods' ? 'Gratis' : 'Potongan', 'Barang Diterima?']
  const rows = usages.map((usage) => ({ usage, bought: `${formatQuantity(usage.bought_quantity)} ${boughtUnit}`, benefit: formatBenefit(promo, usedBenefit(promo, usage)) }))

  return (
    <section className="flex w-full flex-col gap-3">
      <h2 className="text-sm font-semibold text-[#20242d]">Dipakai di {promo.used.orders} Sales Order</h2>
      <ResponsiveList
        message={usages.length === 0 && <p className="px-4 py-10 text-center text-sm text-[#6a7789]">Belum ada yang memakai. Promo ini muncul di form Sales Order kalau barang dan syaratnya cocok.</p>}
        cards={rows.map(({ usage, bought, benefit }) => (
          <RecordCard
            key={usage.id}
            title={usage.customer}
            subtitle={usage.so_no}
            badges={<UsagePill usage={usage} />}
            fields={[
              { label: `${formatDay(usage.used_at)}, dibeli`, value: bought },
              { label: headers[4], value: benefit },
            ]}
          />
        ))}
      >
        <table className="w-full text-left text-[13px] leading-[1.4] text-[#20242d]">
          <thead className="border-b border-[#ebedf1] bg-[#fafafb] text-xs text-[#797c81]">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-4 py-3 font-medium whitespace-nowrap">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ usage, bought, benefit }) => (
              <tr key={usage.id} className="h-[54px] even:bg-[#fafafb]">
                <td className="px-4 font-semibold whitespace-nowrap">{usage.so_no}</td>
                <td className="px-4">{usage.customer}</td>
                <td className="px-4 whitespace-nowrap">{formatDay(usage.used_at)}</td>
                <td className="px-4 whitespace-nowrap">{bought}</td>
                <td className="px-4 font-semibold whitespace-nowrap">{benefit}</td>
                <td className="px-4"><UsagePill usage={usage} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResponsiveList>
    </section>
  )
}
