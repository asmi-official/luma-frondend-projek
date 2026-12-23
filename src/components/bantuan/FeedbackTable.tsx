import { Eye } from 'lucide-react'
import { formatFeedbackDate, type Feedback } from '../../pages/bantuan/types'
import { FeedbackStatusBadge, FeedbackTypeChip } from './FeedbackBadges'

const COLUMNS = 'grid grid-cols-[140px_minmax(200px,1fr)_144px_144px_104px_112px_152px_72px] items-center'

type FeedbackTableProps = {
  rows: Feedback[]
  onView: (feedback: Feedback) => void
}

/** Reports with their type, module, dates and status; each row opens its details */
export function FeedbackTable({ rows, onView }: FeedbackTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
      <div className="min-w-[1080px]">
        <div className={`${COLUMNS} h-11 bg-[#fafafb] text-[10px] leading-[1.4] font-medium text-[#797c81] [&>*]:pr-2 [&>*]:pl-4`}>
          <span>ID Laporan</span>
          <span>Judul</span>
          <span>Kategori</span>
          <span>Modul Terkait</span>
          <span>Tanggal Diajukan</span>
          <span>Terakhir Diperbarui</span>
          <span>Status</span>
          <span className="text-center">Aksi</span>
        </div>

        {rows.length === 0 && <p className="py-14 text-center text-sm text-[#8f99a7]">Tidak ada laporan yang cocok dengan filter</p>}

        {rows.map((feedback, i) => (
          <div
            key={feedback.id}
            className={`${COLUMNS} min-h-14 py-2 text-xs leading-[1.4] [&>*]:pr-2 [&>*]:pl-4 ${i % 2 ? 'bg-[#fafafb]' : 'bg-white'}`}
          >
            <button
              type="button"
              onClick={() => onView(feedback)}
              className="text-left font-medium whitespace-nowrap text-[#4e5bd6] hover:underline"
            >
              {feedback.feedback_number}
            </button>
            <p className="line-clamp-2 font-medium text-[#20242d]" title={feedback.title}>
              {feedback.title}
            </p>
            <span>
              <FeedbackTypeChip type={feedback.type} />
            </span>
            <span className="text-[#6a7789]">{feedback.module}</span>
            <span className="whitespace-nowrap text-[#6a7789]">{formatFeedbackDate(feedback.created_at)}</span>
            <span className="whitespace-nowrap text-[#6a7789]">{formatFeedbackDate(feedback.updated_at)}</span>
            <span>
              <FeedbackStatusBadge status={feedback.status} />
            </span>
            <span className="flex justify-center">
              <button
                type="button"
                onClick={() => onView(feedback)}
                aria-label={`Lihat detail ${feedback.feedback_number}`}
                className="flex size-8 items-center justify-center rounded-lg border border-[#ebedf1] bg-white text-[#6a7789] hover:bg-[#f7f8fc]"
              >
                <Eye size={16} />
              </button>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
