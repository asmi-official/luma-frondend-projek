/** Attachments of Chat AI: what may be attached, and which files go along with a question */

const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif']
const DOCUMENT_EXTENSIONS = ['pdf', 'doc', 'docx', 'xlsx', 'csv', 'md', 'txt']

export const DOCUMENT_ACCEPT = DOCUMENT_EXTENSIONS.map((extension) => `.${extension}`).join(',')

const MB = 1024 * 1024
// The limits of POST /ai-analyst/chat, for one request
export const MAX_FILES = 10
const MAX_FILE_SIZE = 10 * MB
const MAX_TOTAL_SIZE = 20 * MB

/** Photos are shrunk to this longest side: enough to read a receipt, and quick to send on mobile data */
const MAX_IMAGE_SIDE = 1600

export const fileExtension = (name: string) => name.split('.').pop()?.toLowerCase() ?? ''

export const isImageName = (name: string) => IMAGE_EXTENSIONS.includes(fileExtension(name))

const loadImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('unreadable image'))
    }
    image.src = url
  })

async function toSmallPhoto(file: File): Promise<File> {
  const image = await loadImage(file)
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  if (scale === 1 && isImageName(file.name) && file.size <= MB) return file

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  const context = canvas.getContext('2d')!
  // JPEG has no transparency: without this a transparent logo gets a black background
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new Error('unreadable image')
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'foto'}.jpg`, { type: 'image/jpeg' })
}

/** Checks a picked file and shrinks a photo. Throws an Error whose message can be shown to the user. */
export async function prepareFile(file: File): Promise<File> {
  const extension = fileExtension(file.name)

  // Any photo the browser can open is accepted, because it is saved again as JPEG
  if (isImageName(file.name) || file.type.startsWith('image/')) {
    try {
      return await toSmallPhoto(file)
    } catch {
      throw new Error(`${file.name} tidak bisa dibuka. Gunakan foto JPG, PNG, atau WEBP.`)
    }
  }
  if (extension === 'xls') throw new Error(`${file.name} memakai format Excel lama. Simpan ulang sebagai .xlsx.`)
  if (!DOCUMENT_EXTENSIONS.includes(extension)) {
    throw new Error(`${file.name} tidak didukung. Gunakan foto, PDF, Word, Excel, CSV, MD, atau TXT.`)
  }
  if (file.size === 0) throw new Error(`${file.name} kosong.`)
  if (file.size > MAX_FILE_SIZE) throw new Error(`${file.name} lebih dari ${MAX_FILE_SIZE / MB} MB.`)
  return file
}

/** Why these files cannot go into one message together, or null */
export function getFilesError(files: File[]): string | null {
  if (files.length > MAX_FILES) return `Maksimal ${MAX_FILES} lampiran.`
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_SIZE) return `Total lampiran maksimal ${MAX_TOTAL_SIZE / MB} MB.`
  return null
}

/** The files sent for each message: the newest message first, older ones only while they still fit */
export function selectFilesToSend(messages: { files?: File[] }[]): File[][] {
  const selected = messages.map(() => [] as File[])
  let sent: File[] = []
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const files = messages[i].files ?? []
    if (getFilesError([...sent, ...files])) break
    selected[i] = files
    sent = [...sent, ...files]
  }
  return selected
}
