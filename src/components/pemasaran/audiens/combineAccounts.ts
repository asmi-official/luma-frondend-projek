import type { AudienceAccount, AudienceDemographics, AudienceDimension, AudienceShare } from '../../../pages/pemasaran/types'

/** What the dashboard shows, of one account or of several added up */
export type AudienceTotals = Pick<AudienceAccount, 'followers' | 'reach' | 'views' | 'interactions' | 'demographics' | 'updated_at'>

/** null only when no account has the number */
const sum = (values: (number | null)[]) => {
  const known = values.filter((value) => value !== null)
  return known.length > 0 ? known.reduce((total, value) => total + value, 0) : null
}

function combineShares(lists: AudienceShare[][]): AudienceShare[] {
  const people = new Map<string, number>()
  for (const { label, value } of lists.flat()) people.set(label, (people.get(label) ?? 0) + value)
  const total = [...people.values()].reduce((all, value) => all + value, 0)
  return [...people]
    .map(([label, value]) => ({ label, value, percent: total > 0 ? Math.round((value / total) * 1000) / 10 : 0 }))
    .sort((a, b) => b.value - a.value)
}

function combineDemographics(list: AudienceDemographics[]): AudienceDemographics {
  const dimensions = new Set(list.flatMap((item) => Object.keys(item) as AudienceDimension[]))
  return Object.fromEntries([...dimensions].map((key) => [key, combineShares(list.map((item) => item[key] ?? []))]))
}

/** Several accounts as one. Someone who follows two of them counts twice: the platforms do not tell who it is */
export function combineAccounts(accounts: AudienceAccount[]): AudienceTotals {
  const times = accounts.flatMap((account) => account.updated_at ?? []).sort()
  return {
    followers: sum(accounts.map((account) => account.followers)),
    reach: sum(accounts.map((account) => account.reach)),
    views: sum(accounts.map((account) => account.views)),
    interactions: sum(accounts.map((account) => account.interactions)),
    demographics: {
      followers: combineDemographics(accounts.map((account) => account.demographics.followers)),
      engaged: combineDemographics(accounts.map((account) => account.demographics.engaged)),
    },
    // the numbers are only as fresh as the oldest of them
    updated_at: times[0] ?? null,
  }
}
