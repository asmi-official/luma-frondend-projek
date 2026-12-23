import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { FEEDBACK_MODULES, FEEDBACK_TYPES, type FeedbackFormValues, type FeedbackType } from '../../pages/bantuan/types'
import type { Attachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import DrawerPanel from '../global/DrawerPanel'
import { FormField } from '../global/FormSection'
import { textFieldSx } from '../global/inputStyles'
import { FEEDBACK_TYPE_STYLES } from './feedbackStyles'

const EMPTY_FORM: FeedbackFormValues = { type: null, title: '', module: '', details: '', attachment: null }

type FeedbackFormDrawerProps = {
  open: boolean
  onClose: () => void
  onSubmit: (values: FeedbackFormValues) => void
  /** While the report is being sent; the form is locked */
  isSubmitting?: boolean
  /** Why the last send failed, from the API */
  error?: string | null
}

// same limits as the API
const TITLE_MAX_LENGTH = 150
const DETAILS_MAX_LENGTH = 2000

/**
 * "Tambah Feedback": report type, title, related module, details and an attachment.
 * Mount it only while open so each report starts from an empty form.
 */
export function FeedbackFormDrawer({ open, onClose, onSubmit, isSubmitting = false, error }: FeedbackFormDrawerProps) {
  const [values, setValues] = useState<FeedbackFormValues>(EMPTY_FORM)
  const [previewAttachment, setPreviewAttachment] = useState<Attachment | null>(null)
  const set = <K extends keyof FeedbackFormValues>(key: K, value: FeedbackFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  const isValid = Boolean(values.type && values.title.trim() && values.module && values.details.trim() && values.attachment)

  return (
    <>
      <DrawerPanel
        open={open}
        onClose={onClose}
        title="Tambah Feedback"
        description="Ceritakan kendala atau ide yang Anda temukan. Tim kami akan meninjaunya agar LUMA semakin baik."
        footer={
          <>
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => isValid && !isSubmitting && onSubmit(values)}
              disabled={!isValid || isSubmitting}
              className="h-9 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:bg-[#e6e8ed] disabled:text-[#bbbdc2]"
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim'}
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-5 p-4 sm:p-6">
          {error && (
            <p role="alert" className="rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#a72131]">
              {error}
            </p>
          )}

          <FormField label="Tipe Laporan" required>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3" role="radiogroup" aria-label="Tipe Laporan">
              {(Object.keys(FEEDBACK_TYPES) as FeedbackType[]).map((type) => {
                const { icon: Icon, bubble } = FEEDBACK_TYPE_STYLES[type]
                const isActive = values.type === type
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => set('type', type)}
                    className={`flex flex-col gap-2 rounded-xl border px-3 py-2.5 text-left sm:py-3 ${
                      isActive ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] bg-white hover:border-[#c7cbe9]'
                    }`}
                  >
                    <span className="flex w-full items-center gap-2">
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-[10px] ${bubble}`}>
                        <Icon size={16} />
                      </span>
                      {/* phones: the description sits beside the icon, so the four options take half the height */}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-xs leading-[1.4] font-semibold text-[#20242d]">{FEEDBACK_TYPES[type].label}</span>
                        <span className="text-[10px] leading-[1.4] text-[#6a7789] sm:hidden">{FEEDBACK_TYPES[type].description}</span>
                      </span>
                      <span
                        className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                          isActive ? 'border-[#4e5bd6]' : 'border-[#cbced2] bg-white'
                        }`}
                      >
                        {isActive && <span className="size-2 rounded-full bg-[#4e5bd6]" />}
                      </span>
                    </span>
                    <span className="hidden text-[10px] leading-[1.4] text-[#6a7789] sm:block">{FEEDBACK_TYPES[type].description}</span>
                  </button>
                )
              })}
            </div>
          </FormField>

          <FormField label="Judul Laporan" required>
            <TextField
              fullWidth
              size="small"
              value={values.title}
              onChange={(event) => set('title', event.target.value)}
              placeholder="mis. Stok inventory tidak berkurang setelah penjualan"
              slotProps={{ htmlInput: { maxLength: TITLE_MAX_LENGTH, 'aria-label': 'Judul Laporan' } }}
              sx={textFieldSx}
            />
          </FormField>

          <FormField label="Modul Terkait" required>
            <TextField
              select
              fullWidth
              size="small"
              value={values.module}
              onChange={(event) => set('module', event.target.value)}
              slotProps={{
                select: {
                  displayEmpty: true,
                  renderValue: (selected) =>
                    selected ? String(selected) : <span className="text-[#8f99a7]">Pilih modul terkait</span>,
                },
                htmlInput: { 'aria-label': 'Modul Terkait' },
              }}
              sx={textFieldSx}
            >
              {FEEDBACK_MODULES.map((module) => (
                <MenuItem key={module} value={module}>
                  {module}
                </MenuItem>
              ))}
            </TextField>
          </FormField>

          <FormField label="Detail Laporan" required>
            <TextField
              fullWidth
              multiline
              minRows={3}
              value={values.details}
              onChange={(event) => set('details', event.target.value)}
              placeholder="Jelaskan detail laporan yang terjadi..."
              slotProps={{ htmlInput: { maxLength: DETAILS_MAX_LENGTH, 'aria-label': 'Detail Laporan' } }}
              sx={textFieldSx}
            />
          </FormField>

          <FormField label="Lampiran" required>
            <AttachmentUpload value={values.attachment} onChange={(attachment) => set('attachment', attachment)} onPreview={setPreviewAttachment} />
          </FormField>
        </div>
      </DrawerPanel>

      <AttachmentPreviewModal attachment={previewAttachment} title="Lihat Lampiran" onClose={() => setPreviewAttachment(null)} />
    </>
  )
}
