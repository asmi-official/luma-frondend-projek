import { BUYER_HOME_PATH, BUYER_LOGIN_PATH } from './publicPaths'

/** An AI app opens this page for the Owner to allow it, also when nobody is logged in yet */
export const CONSENT_PATH = '/hubungkan-ai'

const isShopPage = (path: string) => path === BUYER_HOME_PATH || path.startsWith(`${BUYER_HOME_PATH}/`)

/** Login address that comes back to the consent page or the online shop; every other page starts again at the dashboard */
export function loginPathFrom({ pathname, search }: { pathname: string; search: string }) {
  const next = encodeURIComponent(pathname + search)
  if (isShopPage(pathname)) return `${BUYER_LOGIN_PATH}?next=${next}`
  return pathname === CONSENT_PATH ? `/login?next=${next}` : '/login'
}

/** A wrong password also answers 401; these pages show it themselves */
export const isLoginPage = (pathname: string) => pathname === '/login' || pathname === BUYER_LOGIN_PATH

/** Page to open after login. Only the consent page is accepted, so a crafted link cannot lead elsewhere. */
export function pageAfterLogin(search: string) {
  const next = new URLSearchParams(search).get('next')
  return next?.startsWith(`${CONSENT_PATH}?`) ? next : '/dashboard'
}

/** Shop page to open after a buyer signs in or up; only pages of the shop are accepted */
export function shopPageAfterLogin(search: string) {
  const next = new URLSearchParams(search).get('next')
  return next && isShopPage(next.split('?')[0]) ? next : BUYER_HOME_PATH
}
