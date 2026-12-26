/** A file picked in a form or already stored on the server (invoice, report attachment, ...) */
export type Attachment = {
  name: string
  /** MIME type, e.g. image/jpeg or application/pdf */
  mimeType: string
  /** Bytes; unknown for a stored file */
  size: number | null
  url: string
  /** Set when the user just picked it, so it can be uploaded */
  file?: File
}

export const isPdfAttachment = (attachment: Pick<Attachment, 'mimeType'>) => attachment.mimeType === 'application/pdf'

/** The API often stores only the file URL, so the name and type are read from it */
export function attachmentFromUrl(url: string | null): Attachment | null {
  if (!url) return null
  const fileName = decodeURIComponent(url.split('?')[0].split('/').pop() || 'lampiran')
  const extension = fileName.split('.').pop()?.toLowerCase()
  return {
    name: fileName,
    mimeType: extension === 'pdf' ? 'application/pdf' : `image/${extension === 'jpg' ? 'jpeg' : extension || 'jpeg'}`,
    size: null,
    url,
  }
}

/** 1258291 -> "1.2 MB"; a stored file with unknown size -> "Tersimpan" */
export function formatFileSize(bytes: number | null) {
  if (bytes === null) return 'Tersimpan'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
