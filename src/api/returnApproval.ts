import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { UPLOAD_TIMEOUT_MS } from './deliveryOrder'
import { downloadPdf } from './downloadPdf'
import type { PriceCorrection } from './purchaseReturn'
import type { ReturnDocument } from './returnOrder'
import type { Pack } from '../utils/pack'

/** Sending a PDF to WhatsApp takes the gateway a moment */
const SEND_TIMEOUT_MS = 25_000

/** Goods a proposal can hold: how many it holds now, and the most it can */
export type RevisableGoods = Pack & { item_id: string; name: string; unit: string; price: number; rest: number; quantity: number; claimed?: PriceCorrection | null }

export type ReviseReturnPayload = { id: string; items: { item_id: string; quantity: number }[]; refund_amount?: number }
export type RecordApprovalPayload = { id: string; name: string; account?: string; proof: File }

/** What a return does until both sides agree, the same for a customer and a supplier. `base` is the only difference */
const approvalApi = <T extends ReturnDocument>(base: '/return-orders' | '/purchase-returns', queryKey: string[]) => ({
  goodsOptions: (id: string) =>
    queryOptions({ queryKey: [...queryKey, 'goods', id], queryFn: async () => (await api.get<{ data: RevisableGoods[] }>(`${base}/${id}/goods`)).data.data, gcTime: 0 }),
  /** Every new amount has to be agreed on again */
  revise: async ({ id, ...body }: ReviseReturnPayload) => (await api.put<{ data: T }>(`${base}/${id}`, body, { timeout: SEND_TIMEOUT_MS })).data.data,
  /** Agreed by chat, phone or in person; the proof stands in for their own tap */
  record: async ({ id, ...fields }: RecordApprovalPayload) => {
    const form = new FormData()
    Object.entries(fields).forEach(([name, value]) => value !== undefined && form.append(name, value))
    return (await api.post<{ data: T }>(`${base}/${id}/approval`, form, { timeout: UPLOAD_TIMEOUT_MS })).data.data
  },
  resend: async (id: string) => (await api.post<{ data: T }>(`${base}/${id}/send`, undefined, { timeout: SEND_TIMEOUT_MS })).data.data,
  download: ({ id, return_no }: T) => downloadPdf(`${base}/${id}/pdf`, `Return-${return_no}`),
})

export type ApprovalApi<T extends ReturnDocument> = ReturnType<typeof approvalApi<T>>
export { approvalApi }
