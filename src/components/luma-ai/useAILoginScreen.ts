import RFB from '@novnc/novnc'
import { useEffect, useRef, useState } from 'react'
import { aiLoginScreenUrl, type AILogin } from '../../api/aiConnector'

export type AILoginScreen = 'connecting' | 'connected' | 'disconnected'

/**
 * Expected size of the sign-in browser's screen on the server (LOGIN_SCREEN_W/H of the middleware's
 * login browser; portrait, so sign-in pages show their one-column mobile layout). The real size is read
 * from the screen once it connects, so an older landscape login browser still fits.
 */
const DEFAULT_SCREEN = { width: 540, height: 960 }

/**
 * The server holds each screen connection for about a minute while the sign-in browser starts. On a busy
 * server the browser can take longer than that, so a screen that drops while the sign-in is still waiting
 * is reconnected a few times before giving up.
 */
const MAX_SCREEN_RETRIES = 5
const SCREEN_RETRY_DELAY_MS = 2000

/** The remote screen (noVNC) of the sign-in browser, attached once the server gives its address */
export function useAILoginScreen(vncPath: string | undefined, state: AILogin['state']) {
  const [screen, setScreen] = useState<AILoginScreen>('connecting')
  const [screenSize, setScreenSize] = useState(DEFAULT_SCREEN)
  const screenRef = useRef<HTMLDivElement>(null)
  // reconnect attempts for this sign-in; a new attempt attaches the screen again
  const [attempt, setAttempt] = useState(0)
  // the latest sign-in state, read when the screen drops
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    if (!vncPath || !screenRef.current) return
    const rfb = new RFB(screenRef.current, aiLoginScreenUrl(vncPath), { wsProtocols: ['binary'] })
    rfb.scaleViewport = true
    rfb.background = 'transparent'
    let retry: ReturnType<typeof setTimeout> | undefined
    const onConnect = () => {
      setScreen('connected')
      // noVNC sizes its canvas to the server's screen before it reports "connect"
      const canvas = screenRef.current?.querySelector('canvas')
      if (canvas && canvas.width > 0 && canvas.height > 0) setScreenSize({ width: canvas.width, height: canvas.height })
    }
    const onDisconnect = () => {
      // still waiting for the sign-in (the browser may still be starting): try the screen again
      if (stateRef.current === 'waiting' && attempt < MAX_SCREEN_RETRIES) {
        setScreen('connecting')
        retry = setTimeout(() => setAttempt((n) => n + 1), SCREEN_RETRY_DELAY_MS)
        return
      }
      setScreen('disconnected')
    }
    rfb.addEventListener('connect', onConnect)
    rfb.addEventListener('disconnect', onDisconnect)
    return () => {
      if (retry) clearTimeout(retry)
      rfb.removeEventListener('connect', onConnect)
      rfb.removeEventListener('disconnect', onDisconnect)
      rfb.disconnect()
    }
  }, [vncPath, attempt])

  const resetScreen = () => {
    setScreen('connecting')
    setAttempt(0)
  }

  return { screen, screenSize, screenRef, resetScreen }
}
