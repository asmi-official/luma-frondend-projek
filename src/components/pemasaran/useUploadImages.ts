import { useEffect, useRef, useState } from 'react'

// Same limits as POST /marketing-contents/upload; Instagram takes at most 10 images in one post
export const MAX_UPLOAD_IMAGES = 10
export const UPLOAD_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 10 * 1024 * 1024

export type PickedImage = { id: string; file: File; previewUrl: string }

/** The images picked in Unggah Konten, in posting order, with their previews */
export function useUploadImages(onError: (message: string | null) => void) {
  const [images, setImages] = useState<PickedImage[]>([])
  const urls = useRef<string[]>([])

  // the previews hold the files in memory until they are released
  useEffect(() => {
    const created = urls.current
    return () => created.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const add = (files: File[]) => {
    const usable = files.filter((file) => UPLOAD_IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_SIZE)
    const room = MAX_UPLOAD_IMAGES - images.length
    if (usable.length < files.length) onError('Sebagian file dilewati. Pakai gambar JPG, PNG, atau WEBP, maksimal 10 MB per gambar.')
    else if (usable.length > room) onError(`Maksimal ${MAX_UPLOAD_IMAGES} gambar, sisanya dilewati.`)
    else onError(null)

    const added = usable.slice(0, room).map((file) => ({ id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file) }))
    urls.current.push(...added.map((image) => image.previewUrl))
    setImages([...images, ...added])
  }

  const remove = (id: string) => setImages(images.filter((image) => image.id !== id))

  const move = (index: number, step: -1 | 1) => {
    const next = [...images]
    const [moved] = next.splice(index, 1)
    if (moved) next.splice(index + step, 0, moved)
    setImages(next)
  }

  return { images, add, remove, move }
}
