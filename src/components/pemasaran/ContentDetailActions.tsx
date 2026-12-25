import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { Check, Download, Play, RefreshCw, Sparkles, Trash2, X } from 'lucide-react'
import type { MarketingContent } from '../../pages/pemasaran/types'

/** What the footer is asking: the normal choices, or one step that needs a second tap */
export type ContentDetailMode = 'review' | 'regenerate' | 'delete'

const buttonSx = {
  height: '40px',
  px: '16px',
  textTransform: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  boxShadow: 'none',
  // two decisions share the row on a phone, natural width on a laptop
  flex: { xs: '1 1 0', sm: '0 0 auto' },
  minWidth: 0,
} as const

const iconSx = { width: '40px', height: '40px', flexShrink: 0, borderRadius: '8px', border: '1px solid #e7e9ed' } as const

const filled = (color: string, hover: string) => ({ ...buttonSx, bgcolor: color, '&:hover': { bgcolor: hover, boxShadow: 'none' } })

type ContentDetailActionsProps = {
  content: MarketingContent
  mode: ContentDetailMode
  onModeChange: (mode: ContentDetailMode) => void
  busy: boolean
  /** label of the unfinished parts ("2 slide"), null when there is nothing to continue */
  resumeLabel: string | null
  canRegenerate: boolean
  canSubmitRegenerate: boolean
  canReview: boolean
  /** the caption has unsaved changes, so approving would approve the old text */
  captionChanged: boolean
  onDelete: () => void
  onResume: () => void
  onRegenerate: () => void
  onReject: () => void
  onApprove: () => void
}

/** Footer of the content detail: small icons for the tools, labelled buttons for the decision */
export default function ContentDetailActions(props: ContentDetailActionsProps) {
  const { content, mode, onModeChange, busy, resumeLabel } = props
  const isRunning = content.status === 'queued' || content.status === 'generating'
  // slides are saved one by one from the strip above
  const canDownload = content.result_url && !isRunning && content.media_type !== 'carousel'

  return (
    <div className="flex w-full shrink-0 items-center gap-2 border-t border-[#e7e9ed] px-4 sm:px-6 py-4">
      {mode !== 'review' ? (
        <>
          <Button variant="text" disabled={busy} onClick={() => onModeChange('review')} sx={{ ...buttonSx, color: '#6a7789', ml: 'auto' }}>
            Batal
          </Button>
          {mode === 'delete' ? (
            <Button variant="contained" disabled={busy} startIcon={<Trash2 size={16} />} onClick={props.onDelete} sx={filled('#c83e50', '#a93241')}>
              Ya, Hapus
            </Button>
          ) : (
            <Button
              variant="contained"
              disabled={busy || !props.canSubmitRegenerate}
              startIcon={<Sparkles size={16} />}
              onClick={props.onRegenerate}
              sx={filled('#4e5bd6', '#3f4bc0')}
            >
              Kirim ke AI
            </Button>
          )}
        </>
      ) : (
        <>
          <div className="mr-auto flex shrink-0 items-center gap-2">
            <Tooltip title="Hapus">
              <IconButton aria-label="Hapus" disabled={busy} onClick={() => onModeChange('delete')} sx={{ ...iconSx, color: '#c83e50' }}>
                <Trash2 size={18} />
              </IconButton>
            </Tooltip>
            {canDownload && (
              <Tooltip title="Unduh">
                <IconButton component="a" href={content.result_url!} download target="_blank" aria-label="Unduh" sx={{ ...iconSx, color: '#4e5bd6' }}>
                  <Download size={18} />
                </IconButton>
              </Tooltip>
            )}
            {props.canRegenerate && (
              <Tooltip title="Buat Ulang">
                <IconButton aria-label="Buat Ulang" disabled={busy} onClick={() => onModeChange('regenerate')} sx={{ ...iconSx, color: '#4e5bd6' }}>
                  <RefreshCw size={18} />
                </IconButton>
              </Tooltip>
            )}
          </div>
          {resumeLabel && (
            <Button variant="contained" disabled={busy} startIcon={<Play size={16} />} onClick={props.onResume} sx={filled('#4e5bd6', '#3f4bc0')}>
              Lanjutkan ({resumeLabel})
            </Button>
          )}
          {props.canReview && content.status !== 'rejected' && (
            <Button variant="outlined" disabled={busy} onClick={props.onReject} startIcon={<X size={16} />} sx={{ ...buttonSx, borderColor: '#c83e50', color: '#c83e50' }}>
              Tolak
            </Button>
          )}
          {props.canReview && content.status !== 'approved' && (
            <Button
              variant="contained"
              disabled={busy || props.captionChanged}
              title={props.captionChanged ? 'Simpan caption dulu' : undefined}
              startIcon={<Check size={16} />}
              onClick={props.onApprove}
              sx={filled('#149042', '#0f7a37')}
            >
              Setujui
            </Button>
          )}
        </>
      )}
    </div>
  )
}
