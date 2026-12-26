import { describe, expect, it } from 'vitest'
import { getFilesError, prepareFile, selectFilesToSend } from './chatFiles'

const file = (name: string, megabytes = 0.001) => new File([new Uint8Array(megabytes * 1024 * 1024)], name)

describe('chat files', () => {
  it('accepts documents and explains why others are refused', async () => {
    for (const name of ['a.pdf', 'a.doc', 'a.docx', 'A.XLSX', 'a.csv', 'a.md']) {
      expect((await prepareFile(file(name))).name).toBe(name)
    }
    await expect(prepareFile(file('a.xls'))).rejects.toThrow('.xlsx')
    await expect(prepareFile(file('a.exe'))).rejects.toThrow('tidak didukung')
    await expect(prepareFile(file('a.pdf', 11))).rejects.toThrow('10 MB')
  })

  it('limits the files of one message', () => {
    expect(getFilesError([file('a.pdf', 9), file('b.pdf', 9)])).toBeNull()
    expect(getFilesError([file('a.pdf', 9), file('b.pdf', 9), file('c.pdf', 9)])).toContain('20 MB')
    expect(getFilesError(Array.from({ length: 11 }, () => file('a.md')))).toContain('10 lampiran')
  })

  it('sends older files again only while they fit', () => {
    const old = file('old.pdf', 9)
    const middle = file('middle.pdf', 9)
    const latest = file('latest.pdf', 9)
    expect(selectFilesToSend([{ files: [old] }, {}, { files: [middle] }, { files: [latest] }])).toEqual([[], [], [middle], [latest]])
  })
})
