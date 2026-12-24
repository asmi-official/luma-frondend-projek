import { Eye } from 'lucide-react'
import { formatFeedbackDate, type Feedback } from '../../pages/bantuan/types'
import ListItemCard from '../global/ListItemCard'
import { FeedbackStatusBadge, FeedbackTypeChip } from './FeedbackBadges'

const COLUMNS = 'grid grid-cols-[144px_minmax(160px,1fr)_136px_128px_100px_108px_136px_60px] items-center'

type FeedbackTableProps = {
  rows: Feedback[]
  onView: (feedback: Feedback) => void
}

const EMPTY_MESSAGE = 'Tidak ada laporan yang cocok dengan filter'

/** Reports with their type, module, dates and status; each row opens its details */
export function FeedbackTable(props: FeedbackTableProps) {
  return (
    <>
      <div className="w-full xl:hidden">
        <FeedbackCards {...props} />
      </div>
      <div className="hidden w-full xl:block">
        <FeedbackRows {...props} />
      </div>
    </>
  )
}

/** Phones and tablets: one card per report (1 column, 2 from sm) */
function FeedbackCards({ rows, onView }: FeedbackTableProps) {
  if (rows.length === 0) {
    return <p className="rounded-xl border border-[#ebedf1] bg-white py-14 text-center text-sm text-[#8f99a7]">{EMPTY_MESSAGE}</p>
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {rows.map((feedback) => (
        <ListItemCard
          key={feedback.id}
          heading={feedback.feedback_number}
          badge={<FeedbackStatusBadge status={feedback.status} />}
          onView={() => onView(feedback)}
          viewLabel={`Lihat detail ${feedback.feedback_number}`}
          fields={[
            { label: 'Modul Terkait', value: feedback.module },
            { label: 'Tanggal Diajukan', value: formatFeedbackDate(feedback.created_at) },
          ]}
        >
          <span className="line-clamp-2 text-sm leading-[1.4] font-semibold text-[#20242d]">{feedback.title}</span>
          <span className="flex">
            <FeedbackTypeChip type={feedback.type} />
          </span>
        </ListItemCard>
      ))}
    </div>
  )
}

/** Wide screens: the table */
function FeedbackRows({ rows, onView }: FeedbackTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
      <div className="min-w-[960px]">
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

        {rows.length === 0 && <p className="py-14 text-center text-sm text-[#8f99a7]">{EMPTY_MESSAGE}</p>}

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
