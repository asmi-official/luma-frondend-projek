/** Builds a CSV (every cell quoted) and downloads it in the browser as `fileName`. */
export function downloadCsv(rows: string[][], fileName: string) {
  const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')

  // The BOM makes Excel read the file as UTF-8, so characters like "–" show correctly
  const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
