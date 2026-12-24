import { useCallback, useEffect, useState } from 'react'

/** Seconds left, counted against the clock so it stays right when the phone sleeps in between */
export function useCountdown(initialSeconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + initialSeconds * 1000)
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)

  useEffect(() => {
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [endsAt])

  const restart = useCallback((seconds: number) => setEndsAt(Date.now() + seconds * 1000), [])
  return { secondsLeft, restart }
}
