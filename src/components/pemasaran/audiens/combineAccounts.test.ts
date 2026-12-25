import { describe, expect, it } from 'vitest'
import type { AudienceAccount } from '../../../pages/pemasaran/types'
import { combineAccounts } from './combineAccounts'

const account = (values: Partial<AudienceAccount>): AudienceAccount => ({
  id: '1', account_name: 'Toko', username: null, avatar_url: null, platform: null, status: 'ready', can_refresh: true,
  followers: null, followers_change: null, followers_since: null, reach: null, views: null, interactions: null,
  demographics: { followers: {}, engaged: {} }, updated_at: null, ...values,
})

describe('combineAccounts', () => {
  it('adds the accounts up and works out the percentages again', () => {
    const city = (label: string, value: number) => ({ label, value, percent: 100 })
    const total = combineAccounts([
      account({ followers: 300, reach: 10, updated_at: '2026-12-25T10:00:00Z', demographics: { followers: { city: [city('Palembang', 100)], age: [city('25-34', 50)] }, engaged: {} } }),
      account({ followers: 100, updated_at: '2026-12-25T08:00:00Z', demographics: { followers: { city: [city('Jakarta', 200), city('Palembang', 100)] }, engaged: {} } }),
    ])
    expect(total).toMatchObject({ followers: 400, reach: 10, views: null, updated_at: '2026-12-25T08:00:00Z' })
    expect(total.demographics.followers.city).toEqual([{ label: 'Palembang', value: 200, percent: 50 }, { label: 'Jakarta', value: 200, percent: 50 }])
    expect(total.demographics.followers.age).toEqual([{ label: '25-34', value: 50, percent: 100 }])
  })
})
