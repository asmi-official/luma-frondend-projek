import { CloudOff, Gauge, Hourglass, PlugZap, RefreshCw, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProfile } from '../../api/auth'
import { routeByLabel } from '../../lib/menuAccess'
import { guidePath } from '../panduan/guide'

/** Why the AI did not answer, as sent by the backend; anything else is shown as a general failure */
const AI_ERRORS: Record<string, { icon: typeof Gauge; title: string }> = {
  ai_limit: { icon: Gauge, title: 'AI sedang limit' },
  ai_timeout: { icon: Hourglass, title: 'AI belum merespons' },
  ai_unavailable: { icon: CloudOff, title: 'AI sedang gangguan' },
  ai_trial_used: { icon: PlugZap, title: 'Jatah coba AI sudah habis' },
}

type AIErrorNoticeProps = {
  code?: string
  message: string
  /** Title when the AI itself is not the cause */
  fallbackTitle: string
  onRetry: () => void
  isRetrying?: boolean
}

/** Tells the owner that the AI is at its limit or down, with a retry and the way to their own AI account */
export default function AIErrorNotice({ code, message, fallbackTitle, onRetry, isRetrying = false }: AIErrorNoticeProps) {
  const { data: profile } = useProfile()
  const aiError = code ? AI_ERRORS[code] : undefined
  const Icon = aiError?.icon ?? TriangleAlert
  // only the Owner can connect an AI account
  const canConnect = Boolean(aiError) && profile?.data.role === 'Owner'
  // retrying cannot help until an account is connected, so connecting becomes the main action
  const mustConnect = code === 'ai_trial_used' && canConnect

  return (
    <div role="alert" className="flex w-full items-start gap-3 rounded-2xl border border-[#f6dfb5] bg-[#fffaf0] p-4">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#fef3e2] text-[#b86e00]">
        <Icon size={17} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-sm leading-[21px] font-semibold text-[#20242d]">{aiError?.title ?? fallbackTitle}</p>
        <p className="text-[13px] leading-5 break-words text-[#6a7789]">
          {message}
          {canConnect && !mustConnect && ' Sambungkan atau cek akun AI Anda di AI Connect supaya tidak bergantung pada AI bawaan Luma.'}
          {mustConnect && ' Kasir dan menu lain tetap jalan seperti biasa.'}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
          {mustConnect && (
            <Link
              to={routeByLabel['AI Connect']}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-[#4e5bd6] px-3 text-[13px] font-semibold text-white hover:bg-[#434fc4]"
            >
              <PlugZap size={14} />
              Sambungkan AI
            </Link>
          )}
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-[#cecaf8] bg-white px-3 text-[13px] font-semibold text-[#4e5bd6] hover:bg-[#f7f8fd] disabled:opacity-60"
          >
            <RefreshCw size={14} className={isRetrying ? 'animate-spin' : ''} />
            Coba Lagi
          </button>
          {canConnect && !mustConnect && (
            <Link to={routeByLabel['AI Connect']} className="text-[13px] font-semibold text-[#4e5bd6] hover:underline">
              Buka AI Connect
            </Link>
          )}
          {canConnect && (
            <Link to={guidePath('chat-ai')} className="text-[13px] font-semibold text-[#4e5bd6] hover:underline">
              Baca Panduan
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
