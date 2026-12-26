import { Clock3, Download, Eye, FileImage, FileText, History, LifeBuoy, MessagesSquare, Paperclip } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useFeedbackDetail } from '../../api/feedback'
import {
  FEEDBACK_FLOW,
  FEEDBACK_STATUS_LABELS,
  feedbackAttachment,
  formatFeedbackDate,
  formatFeedbackTime,
  type FeedbackDetail,
  type FeedbackStatus,
  type FeedbackStatusHistory,
} from '../../pages/bantuan/types'
import { formatFileSize, isPdfAttachment, type Attachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import DrawerPanel from '../global/DrawerPanel'
import { FeedbackStatusBadge, FeedbackTypeChip } from './FeedbackBadges'
import { FEEDBACK_STATUS_STYLES } from './feedbackStyles'

/** "29 Okt 2026 • 10.42" */
function DateTime({ iso, className = '' }: { iso: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
      {formatFeedbackDate(iso)}
      <span className="size-[3px] rounded-full bg-current" />
      {formatFeedbackTime(iso)}
    </span>
  )
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 text-sm leading-[1.4] font-semibold text-[#20242d]">
        <span className="text-[#6a7789]">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  )
}

type TimelineStep = { key: string; status: FeedbackStatus; entry?: FeedbackStatusHistory }

/** Steps already taken (oldest first, from the API), then — unless the report was declined — the ones still waiting */
function buildTimeline(feedback: FeedbackDetail): TimelineStep[] {
  const done: TimelineStep[] = feedback.histories.map((entry) => ({ key: entry.id, status: entry.status, entry }))
  if (feedback.status === 'rejected') return done
  const pending = FEEDBACK_FLOW.filter((status) => !feedback.histories.some((entry) => entry.status === status))
  return [...done, ...pending.map((status) => ({ key: status, status }))]
}

function StatusTimeline({ feedback }: { feedback: FeedbackDetail }) {
  const steps = buildTimeline(feedback)
  return (
    <ol className="flex flex-col">
      {steps.map((step, i) => {
        const style = FEEDBACK_STATUS_STYLES[step.status]
        const Icon = style.icon
        const isDone = Boolean(step.entry)
        // the newest entry for the report's current status is the step it is on now
        const isCurrent = isDone && step.status === feedback.status && !steps.slice(i + 1).some((next) => next.entry)
        const isLast = i === steps.length - 1
        return (
          <li key={step.key} className="flex gap-3">
            <div className="flex w-6 shrink-0 flex-col items-center">
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                  isDone ? '' : 'border border-dashed border-[#d0d5de] bg-white text-[#8f99a7]'
                }`}
                style={
                  isDone
                    ? { backgroundColor: style.bubble, color: style.iconColor, border: isCurrent ? `1px solid ${style.iconColor}` : undefined }
                    : undefined
                }
              >
                <Icon size={12} />
              </span>
              {!isLast && <span className={`w-0.5 flex-1 ${isDone && !isCurrent ? 'bg-[#d0d5de]' : 'bg-[#ebedf1]'}`} />}
            </div>
            <div className={`flex min-w-0 flex-1 flex-col gap-1 ${isLast ? '' : 'pb-4'}`}>
              {step.entry ? (
                <>
                  <span className="flex flex-wrap items-center gap-2">
                    <FeedbackStatusBadge status={step.status} />
                    <DateTime iso={step.entry.created_at} className="text-[10px] leading-[1.4] text-[#6a7789]" />
                  </span>
                  {step.entry.note && <p className="text-[10px] leading-[1.4] text-[#6a7789]">{step.entry.note}</p>}
                </>
              ) : (
                <span className="flex items-center gap-2 pt-0.5 leading-[1.4] text-[#8f99a7]">
                  <span className="text-xs font-medium">{FEEDBACK_STATUS_LABELS[step.status]}</span>
                  <span className="text-[10px]">Menunggu</span>
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function AttachmentRow({ attachment, onPreview }: { attachment: Attachment; onPreview: () => void }) {
  const isPdf = isPdfAttachment(attachment)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#ebedf1] bg-white p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f6f7fe] text-[#4e5bd6]">
        {isPdf ? <FileText size={18} /> : <FileImage size={18} />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
        <p className="truncate text-xs font-medium text-[#20242d]">{attachment.name}</p>
        <p className="text-[10px] text-[#6a7789]">{formatFileSize(attachment.size)}</p>
      </div>
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Lihat ${attachment.name}`}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#ebedf1] text-[#6a7789] hover:bg-[#f7f8fc]"
      >
        <Eye size={16} />
      </button>
      {/* the file is served from the API's host, where `download` is ignored, so it opens in a new tab instead */}
      <a
        href={attachment.url}
        target="_blank"
        rel="noreferrer"
        download={attachment.name}
        aria-label={`Unduh ${attachment.name}`}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#ebedf1] text-[#6a7789] hover:bg-[#f7f8fc]"
      >
        <Download size={16} />
      </a>
    </div>
  )
}

function FeedbackDetailBody({ feedback }: { feedback: FeedbackDetail }) {
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null)
  const attachment = feedbackAttachment(feedback)

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-4">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] leading-[1.4] text-[#6a7789]">ID Laporan</p>
          <p className="text-xs leading-[1.4] font-medium break-all text-[#20242d]">{feedback.feedback_number}</p>
        </div>
        <div className="flex flex-col items-start gap-1">
          <p className="text-[10px] leading-[1.4] text-[#6a7789]">Kategori</p>
          <FeedbackTypeChip type={feedback.type} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[10px] leading-[1.4] text-[#6a7789]">Modul Terkait</p>
          <p className="text-xs leading-[1.4] font-medium text-[#20242d]">{feedback.module}</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[10px] leading-[1.4] text-[#6a7789]">Dilaporkan oleh</p>
          <p className="text-xs leading-[1.4] font-medium text-[#20242d]">{feedback.reporter_name}</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[10px] leading-[1.4] text-[#6a7789]">Dibuat</p>
          <DateTime iso={feedback.created_at} className="text-xs leading-[1.4] font-medium text-[#20242d]" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[10px] leading-[1.4] text-[#6a7789]">Terakhir diperbarui</p>
          <DateTime iso={feedback.updated_at} className="text-xs leading-[1.4] font-medium text-[#20242d]" />
        </div>
      </div>

      <Section icon={<FileText size={16} />} title="Judul Laporan">
        <p className="text-xs leading-[1.4] font-medium text-[#20242d]">{feedback.title}</p>
      </Section>

      <Section icon={<FileText size={16} />} title="Detail Laporan">
        <p className="text-xs leading-[1.4] whitespace-pre-line text-[#20242d]">{feedback.details}</p>
      </Section>

      {attachment && (
        <Section icon={<Paperclip size={16} />} title="Lampiran">
          <AttachmentRow attachment={attachment} onPreview={() => setPreviewAttachment(attachment)} />
        </Section>
      )}

      <Section icon={<History size={16} />} title="Riwayat Status">
        <div className="pt-1">
          <StatusTimeline feedback={feedback} />
        </div>
      </Section>

      <Section icon={<MessagesSquare size={16} />} title="Tanggapan Tim">
        {feedback.responses.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-4 text-xs leading-[1.4] text-[#6a7789]">
            <Clock3 size={18} className="shrink-0 text-[#8f99a7]" />
            Belum ada tanggapan. Tim kami akan segera meninjau laporan Anda.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {feedback.responses.map((response) => (
              <div key={response.id} className="flex items-start gap-3 rounded-xl border border-[#ebedf1] bg-white p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#4e5bd6] text-white">
                  <LifeBuoy size={16} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="text-xs leading-[1.4] font-semibold text-[#20242d]">{response.author_name}</span>
                    <DateTime iso={response.created_at} className="text-[10px] leading-[1.4] text-[#8f99a7]" />
                  </p>
                  <p className="text-xs leading-[1.4] whitespace-pre-line text-[#20242d]">{response.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <AttachmentPreviewModal attachment={previewAttachment} title="Lihat Lampiran" onClose={() => setPreviewAttachment(null)} />
    </div>
  )
}

type FeedbackDetailDrawerProps = {
  /** The report to show; null keeps the drawer closed */
  feedbackId: string | null
  onClose: () => void
}

/** One report, fetched by id: its details, attachment, status history and the Luma team's replies */
export function FeedbackDetailDrawer({ feedbackId, onClose }: FeedbackDetailDrawerProps) {
  const { data, isLoading, isError, refetch } = useFeedbackDetail(feedbackId)
  const feedback = data?.data ?? null

  return (
    <DrawerPanel
      open={feedbackId !== null}
      onClose={onClose}
      title="Detail"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-9 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          Tutup
        </button>
      }
    >
      {isLoading && <p className="py-16 text-center text-sm text-[#8f99a7]">Memuat detail laporan...</p>}
      {isError && (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-[#d1293d]">Detail laporan gagal dimuat.</p>
          <button type="button" onClick={() => refetch()} className="text-sm font-semibold text-[#4e5bd6] hover:underline">
            Coba lagi
          </button>
        </div>
      )}
      {/* keyed by id so the attachment preview of one report never carries over to the next */}
      {feedback && feedback.id === feedbackId && <FeedbackDetailBody key={feedback.id} feedback={feedback} />}
    </DrawerPanel>
  )
}
