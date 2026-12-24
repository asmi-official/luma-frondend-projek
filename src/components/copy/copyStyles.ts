import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import type { NotificationType } from '../../api/notification'

// Yellow warns, green is done, red failed, so the result is clear before reading
const STYLES = {
  running: { icon: LoaderCircle, iconColor: 'animate-spin text-[#4e5bd6]', boxColor: 'border-[#dfe3fb] bg-[#f6f8ff]' },
  done: { icon: CircleCheck, iconColor: 'text-[#149042]', boxColor: 'border-[#a9dcbc] bg-[#eef9f2]' },
  skipped: { icon: CircleAlert, iconColor: 'text-[#d97706]', boxColor: 'border-[#fed07a] bg-[#fff6e6]' },
  failed: { icon: CircleAlert, iconColor: 'text-[#c83e50]', boxColor: 'border-[#f2c7ce] bg-[#fdedef]' },
}

/** Without a type: still running */
export function getCopyStyle(type?: NotificationType) {
  if (!type || type.endsWith('_RUNNING')) return STYLES.running
  if (type.endsWith('_FAILED')) return STYLES.failed
  return type === 'PRODUCT_COPY_SKIPPED' ? STYLES.skipped : STYLES.done
}
