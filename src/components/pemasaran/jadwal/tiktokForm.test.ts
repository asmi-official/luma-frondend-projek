import { describe, expect, it } from 'vitest'
import type { MarketingPublication } from '../../../pages/pemasaran/types'
import { initialTikTokValues, tiktokFormProblem, toTikTokOptions } from './tiktokForm'

const publication = { content: { brief_id: 'b', caption: 'Halo' }, tiktok_settings: null } as MarketingPublication

describe('TikTok form', () => {
  it('starts without a privacy choice and with every interaction off', () => {
    const values = initialTikTokValues(publication)
    expect(values).toMatchObject({ title: 'Halo', privacy_level: '', allow_comment: false, allow_duet: false, allow_stitch: false, is_promotion: false, ai_generated: true })
    expect(tiktokFormProblem(values, null, 600)).toContain('siapa yang bisa melihat')
  })

  it('asks what is promoted, and refuses a private paid partnership', () => {
    const values = { ...initialTikTokValues(publication), privacy_level: 'SELF_ONLY' as const, is_promotion: true }
    expect(tiktokFormProblem(values, null, 600)).toContain('mempromosikan')
    expect(tiktokFormProblem({ ...values, branded_content: true }, null, 600)).toContain('Hanya saya')
    expect(tiktokFormProblem({ ...values, own_brand: true }, 45, 600)).toBeNull()
    expect(tiktokFormProblem({ ...values, own_brand: true }, 45, 30)).toContain('30 detik')
  })

  it('drops the promotion labels when promotion is switched off again', () => {
    const options = toTikTokOptions({ ...initialTikTokValues(publication), privacy_level: 'SELF_ONLY', own_brand: true, is_promotion: false })
    expect(options.own_brand).toBe(false)
    expect(options).not.toHaveProperty('is_promotion')
  })
})
