import type { AIAccount, AIAccountStatus, AIProvider } from '../../api/aiConnector'

export type BadgeTone = 'success' | 'neutral' | 'danger'

type AccountBadge = { tone: BadgeTone; label: string }

/** An API-key service (e.g. ChatGPT) has one key instead of accounts signed in through the server's browser */
export const usesApiKey = (provider: AIProvider) => provider.driver_info.auth === 'api_key'

const BROWSER_WORDS = {
  add: 'Tambah Akun',
  addIcon: 'plus',
  renew: 'Login Ulang',
  renewIcon: 'log-in',
  check: 'Cek Sesi',
  rejected: 'Perlu login ulang',
}

const API_KEY_WORDS = {
  add: 'Ganti Key',
  addIcon: 'key-round',
  renew: 'Ganti Key',
  renewIcon: 'key-round',
  check: 'Cek Key',
  rejected: 'Key ditolak',
}

export const connectionWords = (provider: AIProvider) => (usesApiKey(provider) ? API_KEY_WORDS : BROWSER_WORDS)

export function accountStatus(provider: AIProvider, status: AIAccountStatus): AccountBadge {
  switch (status) {
    case 'ok':
      return { tone: 'success', label: 'Terhubung' }
    case 'unchecked':
      return { tone: 'neutral', label: 'Belum dicek' }
    case 'needs_login':
      return { tone: 'danger', label: connectionWords(provider).rejected }
    case 'error':
      return { tone: 'danger', label: 'Bermasalah' }
  }
}

export const needsLogin = (account: AIAccount) => account.status === 'needs_login' || account.status === 'error'

/** The provider's overall state, from its accounts */
export function providerStatus(provider: AIProvider, accounts: AIAccount[]): AccountBadge {
  if (accounts.some((account) => account.enabled && account.status === 'ok')) return accountStatus(provider, 'ok')
  if (accounts.some(needsLogin)) return accountStatus(provider, 'needs_login')
  return { tone: 'neutral', label: 'Belum terhubung' }
}

export const primaryButtonSx = {
  height: '36px',
  px: '16px',
  flexShrink: 0,
  bgcolor: '#4e5bd6',
  color: '#fdfeff',
  textTransform: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  boxShadow: 'none',
  '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
} as const

export const outlinedButtonSx = {
  height: '36px',
  px: '16px',
  flexShrink: 0,
  textTransform: 'none',
  borderRadius: '8px',
  borderColor: '#4e5bd6',
  color: '#4e5bd6',
  bgcolor: '#fdfeff',
  fontWeight: 600,
  '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
} as const
