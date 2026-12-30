import { useEffect, useState } from 'react'

const TICK_MS = 30_000

/** The current time, moving on by itself, for "8 menit" labels on a page that stays open */
export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(timer)
  }, [])
  return now
}
