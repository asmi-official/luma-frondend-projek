import type { CreateSocialAccountPayload } from '../../api/socialAccount'
import type { PublishMode, SocialAccount } from '../../pages/pemasaran/types'

export type SocialAccountFormValues = {
  publish_mode: PublishMode
  access_token: string
  refresh_token: string
  /** YYYY-MM-DD, optional */
  token_expires_at: string
  account_name: string
  username: string
  is_active: boolean
}

/** A new account starts as manual upload: just a name, no token to look for */
export const newSocialAccountValues: SocialAccountFormValues = {
  publish_mode: 'manual',
  access_token: '',
  refresh_token: '',
  token_expires_at: '',
  account_name: '',
  username: '',
  is_active: true,
}

/** The tokens of a saved account are never sent back, so their fields start empty */
export const savedSocialAccountValues = (account: SocialAccount): SocialAccountFormValues => ({
  ...newSocialAccountValues,
  publish_mode: account.publish_mode,
  account_name: account.account_name,
  username: account.username ?? '',
  is_active: account.is_active,
})

export function toSocialAccountPayload(values: SocialAccountFormValues): Omit<CreateSocialAccountPayload, 'platform_id' | 'company_id'> {
  const isApi = values.publish_mode === 'api'
  return {
    publish_mode: values.publish_mode,
    is_active: values.is_active,
    ...(isApi && {
      access_token: values.access_token.trim() || undefined,
      refresh_token: values.refresh_token.trim() || undefined,
      // end of the chosen day, local time
      token_expires_at: values.token_expires_at ? new Date(`${values.token_expires_at}T23:59:59`).toISOString() : undefined,
    }),
    ...(!isApi && {
      account_name: values.account_name.trim(),
      username: values.username.trim().replace(/^@/, ''),
    }),
  }
}
