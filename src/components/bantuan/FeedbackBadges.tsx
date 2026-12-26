import { FEEDBACK_STATUS_LABELS, FEEDBACK_TYPES, type FeedbackStatus, type FeedbackType } from '../../pages/bantuan/types'
import StatusPill from '../global/StatusPill'
import { FEEDBACK_STATUS_STYLES, FEEDBACK_TYPE_STYLES } from './feedbackStyles'

export function FeedbackStatusBadge({ status }: { status: FeedbackStatus }) {
  return <StatusPill tone={FEEDBACK_STATUS_STYLES[status].tone}>{FEEDBACK_STATUS_LABELS[status]}</StatusPill>
}

export function FeedbackTypeChip({ type }: { type: FeedbackType }) {
  const { icon: Icon, chip } = FEEDBACK_TYPE_STYLES[type]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full py-[3px] pr-2.5 pl-2 text-[10px] leading-[1.4] font-medium whitespace-nowrap ${chip}`}>
      <Icon size={14} />
      {FEEDBACK_TYPES[type].label}
    </span>
  )
}
