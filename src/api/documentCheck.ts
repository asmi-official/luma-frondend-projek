import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { Pack } from '../utils/pack'

/** What Luma has on record for a document, to compare with the PDF someone holds */
export type DocumentCheck = {
  /** "Invoice", "Surat jalan" */
  title: string
  no: string
  /** pending = valid but not finished yet; cancelled = must not be used any more */
  state: 'official' | 'pending' | 'cancelled'
  /** Continues the title: "tercatat lunas" */
  status: string
  issuer: string
  facts: { label: string; value: string }[]
  /** Without prices on a delivery note */
  items: (Pack & { name: string; quantity: number; unit: string; price?: number })[]
  total?: { label: string; amount: number }
  events: { label: string; at: string }[]
}

export const isDocumentUnknown = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useDocumentCheck(kind: string, code: string) {
  return useQuery({
    queryKey: ['document-check', kind, code],
    queryFn: async () => (await api.get<{ data: DocumentCheck }>(`/document-checks/${kind}/${code}`)).data.data,
    retry: (failures, error) => !isDocumentUnknown(error) && failures < 2,
  })
}
