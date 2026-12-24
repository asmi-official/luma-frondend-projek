/** An AI app opens this page for the Owner to allow it, also when nobody is logged in yet */
export const CONSENT_PATH = '/hubungkan-ai'

/** Login address that comes back to the consent page; every other page starts again at the dashboard */
export function loginPathFrom({ pathname, search }: { pathname: string; search: string }) {
  return pathname === CONSENT_PATH ? `/login?next=${encodeURIComponent(pathname + search)}` : '/login'
}

/** Page to open after login. Only the consent page is accepted, so a crafted link cannot lead elsewhere. */
export function pageAfterLogin(search: string) {
  const next = new URLSearchParams(search).get('next')
  return next?.startsWith(`${CONSENT_PATH}?`) ? next : '/dashboard'
}
