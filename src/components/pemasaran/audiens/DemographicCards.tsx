import { useState } from 'react'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import type { AudienceAccount, AudienceDimension, AudienceShare } from '../../../pages/pemasaran/types'
import { DIMENSIONS, formatCount, isFacebook, shareLabel, visibleShares } from './audienceText'

type Group = keyof AudienceAccount['demographics']

const GROUPS: { key: Group; label: string }[] = [
  { key: 'followers', label: 'Pengikut' },
  { key: 'engaged', label: 'Yang Berinteraksi' },
]

/** Bars of one dimension. Every bar carries its own number, so nothing is hidden behind a hover */
function DemographicCard({ dimension, title, icon, shares }: { dimension: AudienceDimension; title: string; icon: string; shares: AudienceShare[] }) {
  return (
    <section className="mb-3 flex w-full break-inside-avoid flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#20242d]">
        <DynamicLucideIcon name={icon} size={16} className="text-[#4e5bd6]" />
        {title}
      </h3>
      <ul className="flex w-full flex-col gap-3">
        {visibleShares(dimension, shares).map((share) => (
          <li key={share.label} className="flex w-full flex-col gap-1.5">
            <div className="flex w-full items-baseline justify-between gap-3 text-xs">
              <span className="min-w-0 truncate text-[#20242d]" title={shareLabel(dimension, share.label)}>
                {shareLabel(dimension, share.label)}
              </span>
              <span className="shrink-0 text-[#6a7789]">
                <span className="font-semibold text-[#20242d]">{share.percent.toLocaleString('id-ID')}%</span> · {formatCount(share.value)} orang
              </span>
            </div>
            <span className="h-2 w-full overflow-hidden rounded-[4px] bg-[#f2f3f5]" aria-hidden="true">
              <span className="block h-full rounded-[4px] bg-[#4e5bd6]" style={{ width: `${share.percent}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Age, gender, city and country of an account's audience, whichever the platform gives */
export default function DemographicCards({ account }: { account: AudienceAccount }) {
  const groups = GROUPS.filter(({ key }) => Object.keys(account.demographics[key]).length > 0)
  const [picked, setPicked] = useState<Group>('followers')
  const group = groups.find(({ key }) => key === picked) ?? groups[0]
  if (!group) return null
  const demographics = account.demographics[group.key]

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-[#20242d]">Siapa Audiensmu</h2>
        {groups.length > 1 && (
          <div role="tablist" className="flex gap-1 rounded-lg bg-[#f2f3f5] p-1">
            {groups.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={group.key === key}
                onClick={() => setPicked(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${group.key === key ? 'bg-white text-[#4e5bd6] shadow-sm' : 'text-[#6a7789]'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {/* columns instead of a grid: the cards differ in height and must not leave gaps next to each other */}
      <div className="-mb-3 w-full gap-3 md:mb-0 md:columns-2">
        {DIMENSIONS.map(({ key, title, icon }) => {
          const shares = demographics[key]
          return shares && <DemographicCard key={key} dimension={key} title={title} icon={icon} shares={shares} />
        })}
      </div>
      {isFacebook(account) && (
        <p className="text-xs leading-[1.6] text-[#8f99a7]">Facebook tidak lagi memberi umur dan gender pengikut Halaman, jadi yang tampil hanya daerahnya.</p>
      )}
    </div>
  )
}
