import { Ban, Bug, CircleCheck, Lightbulb, Loader, MessageCircle, Search, Send, Wrench, type LucideIcon } from 'lucide-react'
import type { FeedbackStatus, FeedbackType } from '../../pages/bantuan/types'
import type { StatusPillTone } from '../global/StatusPill'

/** Icon and colours of each report type: the chip in the table and the bubble in the form */
export const FEEDBACK_TYPE_STYLES: Record<FeedbackType, { icon: LucideIcon; chip: string; bubble: string }> = {
  bug: { icon: Bug, chip: 'bg-[#fef2f2] text-[#d1293d]', bubble: 'bg-[#fef2f2] text-[#d1293d]' },
  technical: { icon: Wrench, chip: 'bg-[#fff5e5] text-[#a65e00]', bubble: 'bg-[#fff5e5] text-[#d97706]' },
  feature: { icon: Lightbulb, chip: 'bg-[#edeffb] text-[#4e5bd6]', bubble: 'bg-[#edeffb] text-[#4e5bd6]' },
  other: { icon: MessageCircle, chip: 'bg-[#f3f4f6] text-[#6a7789]', bubble: 'bg-[#f3f4f6] text-[#6a7789]' },
}

/** Icon and colours of each status: the badge, the summary card and the timeline bubble */
export const FEEDBACK_STATUS_STYLES: Record<
  FeedbackStatus,
  { icon: LucideIcon; tone: StatusPillTone; accent: string; bubble: string; iconColor: string }
> = {
  submitted: { icon: Send, tone: 'teal', accent: '#acfffa', bubble: '#e8f8f7', iconColor: '#268f89' },
  reviewing: { icon: Search, tone: 'purple', accent: '#d7c9ff', bubble: '#f4f0ff', iconColor: '#8066b5' },
  in_progress: { icon: Loader, tone: 'amber', accent: '#ffead2', bubble: '#fff4e8', iconColor: '#b97855' },
  resolved: { icon: CircleCheck, tone: 'green', accent: '#cdffe0', bubble: '#e7f4ec', iconColor: '#149042' },
  rejected: { icon: Ban, tone: 'gray', accent: '#d9ecff', bubble: '#f5f6f7', iconColor: '#8a929b' },
}
