/** Downloads a blob in the browser as `fileName` */
export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  // Later: some phone browsers only start reading the file after the click has returned
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
