import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '../lib/axios'
import type { DeliveryOrderStatus } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import type { Pack } from '../utils/pack'

/** Phone photos over a mobile connection */
const UPLOAD_TIMEOUT_MS = 60_000

/** A delivery as its customer sees it, without a login */
export type DeliveryNote = {
  id: string
  do_no: string
  so_no: string
  status: DeliveryOrderStatus
  created_at: string
  received_at: string | null
  receipt_uploaded_at: string | null
  /** Why the supplier asks for another photo */
  receipt_reject_reason: string | null
  /** Null when the supplier's own team delivers, who take the photo themselves */
  courier: string | null
  driver: { name: string | null; phone: string | null; vehicle_no: string | null }
  recipient_name: string
  branch: { name: string }
  items: (Pack & { id: string; product_name: string; unit: string; quantity: number; received_quantity: number | null })[]
}

type Response = { data: DeliveryNote }
const noteKey = (id: string) => ['delivery-note', id]

export const isNoteMissing = (error: unknown) => isAxiosError(error) && error.response?.status === 404

export function useDeliveryNote(id: string) {
  return useQuery({
    queryKey: noteKey(id),
    queryFn: async () => (await api.get<Response>(`/delivery-notes/${id}`)).data.data,
    retry: (failures, error) => !isNoteMissing(error) && failures < 2,
  })
}

export const downloadNote = async ({ id, do_no }: Pick<DeliveryNote, 'id' | 'do_no'>) => downloadPdf(`/delivery-notes/${id}/pdf`, `Surat-Jalan-${do_no}`)

export function useSendSignedNote(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (photo: File) => {
      const form = new FormData()
      form.append('photo', photo)
      return (await api.post<Response>(`/delivery-notes/${id}/receipt`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
    },
    onSuccess: (note) => queryClient.setQueryData(noteKey(id), note),
  })
}
