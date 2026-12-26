import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { SOCIAL_ACCOUNT_QUERY_KEY, startSocialOAuth } from '../../api/socialAccount'
import { api } from '../../lib/axios'

/** What the backend's OAuth callback page sends back to this window before closing itself */
export type SocialOAuthResult = {
  ok: boolean
  title: string
  message: string
  account_name?: string
  /** the platform used the account still signed in on this browser, so nothing new was added */
  reconnected?: boolean
}

type OAuthMessage = Partial<SocialOAuthResult> & { source?: string }

const POPUP_NAME = 'luma-social-oauth'
const POPUP_FEATURES = 'width=520,height=720'

/**
 * Connects an account through the platform's own sign-in page (e.g. instagram.com) in a popup.
 * The user signs in and clicks "Allow" there; the backend saves the account and its callback page
 * reports back here. The user never sees a token.
 */
export function useSocialOAuthPopup(branchId: string, onResult: (result: SocialOAuthResult) => void) {
  const queryClient = useQueryClient()
  const [pendingPlatformId, setPendingPlatformId] = useState<string | null>(null)
  const popupRef = useRef<Window | null>(null)
  const onResultRef = useRef(onResult)

  useEffect(() => {
    onResultRef.current = onResult
  }, [onResult])

  // the result comes from the backend's callback page. It may be served from another address than the API
  // (e.g. a public HTTPS tunnel registered as the redirect URL), so the popup this page opened counts too
  useEffect(() => {
    const backendOrigin = new URL(api.defaults.baseURL ?? '/api', window.location.origin).origin
    const handleMessage = (event: MessageEvent<OAuthMessage>) => {
      const fromOurPopup = popupRef.current !== null && event.source === popupRef.current
      if ((!fromOurPopup && event.origin !== backendOrigin) || event.data?.source !== 'luma-social-oauth') return
      setPendingPlatformId(null)
      queryClient.invalidateQueries({ queryKey: SOCIAL_ACCOUNT_QUERY_KEY })
      onResultRef.current({
        ok: Boolean(event.data.ok),
        title: event.data.title ?? '',
        message: event.data.message ?? '',
        account_name: event.data.account_name,
        reconnected: Boolean(event.data.reconnected),
      })
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [queryClient])

  // closed without a result (by hand, or the platform cut the link to this window): refresh the list anyway
  useEffect(() => {
    if (!pendingPlatformId) return
    const timer = setInterval(() => {
      if (!popupRef.current || popupRef.current.closed) {
        clearInterval(timer)
        setPendingPlatformId(null)
        queryClient.invalidateQueries({ queryKey: SOCIAL_ACCOUNT_QUERY_KEY })
      }
    }, 800)
    return () => clearInterval(timer)
  }, [pendingPlatformId, queryClient])

  const connect = async (platformId: string) => {
    // opened inside the click so the browser does not block it; its address is set once the link arrives
    const popup = window.open('', POPUP_NAME, POPUP_FEATURES)
    popupRef.current = popup
    setPendingPlatformId(platformId)
    try {
      const url = await startSocialOAuth(platformId, branchId)
      // popups blocked (or a phone browser): continue in this tab, the callback page links back to Luma
      if (popup) popup.location.href = url
      else window.location.href = url
    } catch (error) {
      popup?.close()
      setPendingPlatformId(null)
      throw error
    }
  }

  return { connect, pendingPlatformId }
}
