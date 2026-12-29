import { api } from '../lib/axios'
import { saveBlob } from '../utils/saveBlob'

/** Document numbers contain slashes, which a file name cannot */
export async function downloadPdf(url: string, name: string) {
  const { data } = await api.get<Blob>(url, { responseType: 'blob' })
  saveBlob(data, `${name.replace(/\//g, '-')}.pdf`)
}
