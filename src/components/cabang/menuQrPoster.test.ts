import { describe, expect, it } from 'vitest'
import { wrapText } from './menuQrPoster'

const wrap = (text: string) => wrapText(text, (line) => line.length <= 10, 2)

describe('branch name on the QR poster', () => {
  it('stays on one line when it fits', () => {
    expect(wrap('Kopi Senja')).toEqual(['Kopi Senja'])
  })

  it('continues on a second line', () => {
    expect(wrap('Kopi Senja Malang')).toEqual(['Kopi Senja', 'Malang'])
  })

  it('cuts what does not fit in two lines', () => {
    expect(wrap('Kopi Senja Malang Kota Raya')).toEqual(['Kopi Senja', 'Malang Ko…'])
    expect(wrap('Restoransangatpanjang')).toEqual(['Restorans…'])
  })
})
