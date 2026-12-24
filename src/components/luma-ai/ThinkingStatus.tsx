import { useEffect, useState } from 'react'

const SLOW_AFTER_MS = 45_000

/** Shown while the AI answers; after a while it says so, or a slow AI looks like a page that hangs */
export default function ThinkingStatus() {
  const [isSlow, setIsSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <p role="status" className="flex items-center gap-2 text-sm text-[#8f99a7]">
      <span className="size-2.5 shrink-0 animate-pulse rounded-full bg-[#4e5bd6]" />
      {isSlow ? 'AI butuh waktu lebih lama dari biasanya. Masih ditunggu, paling lama sekitar 5 menit.' : 'Sedang berpikir…'}
    </p>
  )
}
