import QRCode from 'qrcode'
import logoUrl from '../../assets/logo.svg'

const WIDTH = 1000
const HEIGHT = 1414
const QR_SIZE = 680
const NAME_WIDTH = WIDTH - 160
const NAME_LINES = 2

/** Splits the text over lines that fit; what is left after the last line is cut with "…" */
export function wrapText(text: string, fits: (line: string) => boolean, maxLines: number) {
  const lines: string[] = []
  for (const word of text.trim().split(/\s+/)) {
    const joined = lines.length > 0 ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length > 0 && fits(joined)) lines[lines.length - 1] = joined
    else lines.push(word)
  }
  const above = lines.slice(0, Math.min(lines.length, maxLines) - 1)
  let last = lines.slice(above.length).join(' ')
  if (fits(last)) return [...above, last]
  while (last.length > 1 && !fits(`${last}…`)) last = last.slice(0, -1).trimEnd()
  return [...above, `${last}…`]
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** The page to print and put on the counter: branch name, QR code and what to do with it. Returns a PNG data URL */
export async function drawMenuQrPoster(branchName: string, url: string) {
  // Quartile correction: still scans with a scratch or a stain on the paper
  const [qr, logo] = await Promise.all([
    QRCode.toCanvas(url, { width: QR_SIZE, margin: 4, errorCorrectionLevel: 'Q' }),
    loadImage(logoUrl),
    document.fonts.load('700 72px Inter'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')!
  const write = (text: string, y: number, font: string, color: string) => {
    context.font = `${font} Inter, sans-serif`
    context.fillStyle = color
    context.fillText(text, WIDTH / 2, y)
  }

  context.fillStyle = '#4e5bd6'
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.textAlign = 'center'
  context.font = '700 72px Inter, sans-serif'
  const lines = wrapText(branchName, (line) => context.measureText(line).width <= NAME_WIDTH, NAME_LINES)
  const nameTop = lines.length === 1 ? 190 : 150
  lines.forEach((line, index) => write(line, nameTop + index * 86, '700 72px', '#ffffff'))

  context.fillStyle = '#ffffff'
  context.beginPath()
  context.roundRect((WIDTH - 800) / 2, 300, 800, 800, 48)
  context.fill()
  context.drawImage(qr, (WIDTH - QR_SIZE) / 2, 300 + (800 - QR_SIZE) / 2, QR_SIZE, QR_SIZE)

  write('Scan untuk melihat menu', 1200, '700 56px', '#ffffff')
  write('Arahkan kamera HP ke kode ini', 1262, '500 34px', '#e3e5ff')
  const logoHeight = 44
  const logoWidth = (logo.width / logo.height) * logoHeight
  context.filter = 'brightness(0) invert(1)'
  context.drawImage(logo, (WIDTH - logoWidth) / 2, 1318, logoWidth, logoHeight)
  return canvas.toDataURL('image/png')
}
