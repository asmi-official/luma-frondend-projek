const CAPTURE_TIMEOUT_MS = 15000
const MAX_WIDTH = 1280

/**
 * A JPEG frame of a video, taken in the browser (around 1 second in, or the middle of a short video).
 * The backend keeps it as the video's preview and sends it to the AI when the video is a style reference.
 * Resolves null when the browser cannot decode the video (e.g. some .mov codecs): the video still uploads.
 */
export function captureVideoThumbnail(file: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    let settled = false

    const finish = (blob: Blob | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      video.removeAttribute('src')
      video.load()
      URL.revokeObjectURL(url)
      resolve(blob)
    }
    const timer = setTimeout(() => finish(null), CAPTURE_TIMEOUT_MS)

    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.onerror = () => finish(null)
    video.onloadedmetadata = () => {
      video.currentTime = Number.isFinite(video.duration) ? Math.min(1, video.duration / 2) : 0
    }
    video.onseeked = () => {
      const scale = Math.min(1, MAX_WIDTH / (video.videoWidth || MAX_WIDTH))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(video.videoWidth * scale)
      canvas.height = Math.round(video.videoHeight * scale)
      const context = canvas.getContext('2d')
      if (!context || !canvas.width || !canvas.height) return finish(null)
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => finish(blob), 'image/jpeg', 0.85)
    }
    video.src = url
  })
}
