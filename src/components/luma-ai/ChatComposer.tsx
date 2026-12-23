import { ArrowUp, FileText, Image, Plus } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent, type KeyboardEvent } from 'react'
import { DOCUMENT_ACCEPT, getFilesError, prepareFile } from '../../utils/chatFiles'
import ChatFileChip from './ChatFileChip'

/** Same limit as the backend */
const MAX_LENGTH = 12_000
const MAX_INPUT_HEIGHT = 200
const formatNumber = (value: number) => value.toLocaleString('id-ID')

type ChatComposerProps = {
  /** While the AI is answering the next message can be written, but not sent */
  isBusy: boolean
  onSend: (text: string, files: File[]) => void
}

/** The message box of Chat AI: grows with the text, and takes photos and documents (picked, pasted or dropped) */
export default function ChatComposer({ isBusy, onSend }: ChatComposerProps) {
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const photoRef = useRef<HTMLInputElement>(null)
  const documentRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const isTooLong = text.trim().length > MAX_LENGTH
  const canSend = !isBusy && !isTooLong && (text.trim().length > 0 || files.length > 0)

  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = `${Math.min(input.scrollHeight, MAX_INPUT_HEIGHT)}px`
  }, [text])

  useEffect(() => {
    if (!isMenuOpen) return
    const handleMouseDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsMenuOpen(false)
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [isMenuOpen])

  const addFiles = async (picked: File[]) => {
    if (picked.length === 0) return
    const results = await Promise.allSettled(picked.map(prepareFile))
    const ready = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))
    const refused = results.find((result) => result.status === 'rejected')
    const limitError = getFilesError([...files, ...ready])
    if (!limitError) setFiles((current) => [...current, ...ready])
    setError(limitError ?? (refused ? (refused.reason as Error).message : null))
  }

  const pick = (input: HTMLInputElement | null) => {
    setIsMenuOpen(false)
    input?.click()
  }

  const send = () => {
    if (!canSend) return
    onSend(text.trim(), files)
    setText('')
    setFiles([])
    setError(null)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // On a phone Enter starts a new line, like in other chat apps; there the button sends
    const hasKeyboard = window.matchMedia('(pointer: fine)').matches
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && hasKeyboard) {
      event.preventDefault()
      send()
    }
  }

  const handlePaste = (event: ClipboardEvent) => {
    if (event.clipboardData.files.length === 0) return
    event.preventDefault()
    void addFiles([...event.clipboardData.files])
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    void addFiles([...event.dataTransfer.files])
  }

  const fileInput = (ref: typeof photoRef, accept: string, label: string) => (
    <input
      ref={ref}
      type="file"
      multiple
      accept={accept}
      aria-label={label}
      className="hidden"
      onChange={(event) => {
        void addFiles([...(event.target.files ?? [])])
        // So the same file can be picked again after it was removed
        event.target.value = ''
      }}
    />
  )

  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        send()
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
      className="flex w-full flex-col gap-2"
    >
      {error && (
        <p role="alert" className="rounded-xl bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
          {error}
        </p>
      )}
      {isTooLong && (
        <p role="alert" className="rounded-xl bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
          Pesan terlalu panjang: {formatNumber(text.trim().length)} dari maksimal {formatNumber(MAX_LENGTH)} karakter. Pendekkan, atau lampirkan sebagai file Word, PDF, atau TXT.
        </p>
      )}

      <div className="flex w-full flex-col rounded-3xl border border-[#e1e4ea] bg-white p-2 shadow-[0_2px_12px_rgba(32,36,45,0.06)] focus-within:border-[#b9c0ee]">
        {files.length > 0 && (
          <div className="flex gap-3 overflow-x-auto px-2 pt-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {files.map((file, i) => (
              <ChatFileChip key={`${file.name}-${i}`} name={file.name} file={file} onRemove={() => setFiles(files.filter((_, index) => index !== i))} />
            ))}
          </div>
        )}

        <textarea
          ref={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          rows={1}
          aria-invalid={isTooLong}
          placeholder="Tanya apa saja…"
          aria-label="Pesan"
          // 16px: a smaller font makes iPhones zoom in on focus
          className="w-full resize-none bg-transparent px-2.5 py-2 text-base leading-6 text-[#20242d] outline-none placeholder:text-[#8f99a7] md:text-[15px]"
        />

        <div className="flex items-center justify-between">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-label="Tambah lampiran"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              className="flex size-10 items-center justify-center rounded-full text-[#4a5361] hover:bg-[#f1f2f6]"
            >
              <Plus size={22} />
            </button>
            {isMenuOpen && (
              <div role="menu" className="absolute bottom-full left-0 z-10 mb-2 flex w-[230px] flex-col rounded-2xl border border-[#e9e9ea] bg-white p-1.5 shadow-lg">
                <button type="button" role="menuitem" onClick={() => pick(photoRef.current)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm text-[#20242d] hover:bg-[#f7f8fc]">
                  <Image size={18} className="shrink-0 text-[#6a7789]" />
                  Foto
                </button>
                <button type="button" role="menuitem" onClick={() => pick(documentRef.current)} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-1.5 text-left text-sm text-[#20242d] hover:bg-[#f7f8fc]">
                  <FileText size={18} className="shrink-0 text-[#6a7789]" />
                  <span className="flex flex-col">
                    File
                    <span className="text-[11px] text-[#8f99a7]">PDF, Word, Excel, CSV, MD, TXT</span>
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSend}
            aria-label="Kirim"
            className="flex size-10 items-center justify-center rounded-full bg-[#4e5bd6] text-white transition-opacity disabled:opacity-35"
          >
            <ArrowUp size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {fileInput(photoRef, 'image/*', 'Pilih foto')}
      {fileInput(documentRef, DOCUMENT_ACCEPT, 'Pilih file')}
    </form>
  )
}
