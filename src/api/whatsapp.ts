import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'

const WHATSAPP_QUERY_KEY = ['whatsapp']

/** While the owner types the code in WhatsApp, the link has to show up here by itself */
const LINKING_POLL_MS = 3_000

/** WhatsApp takes a while to hand out a code */
const CODE_TIMEOUT_MS = 35_000

/** The business's WhatsApp number that sends the receipts */
export type WhatsappStatus = {
  is_linked: boolean
  is_online: boolean
  /** The number that is linked */
  sender: string | null
  /** The owner's number in Profil, used for the next link */
  phone: string | null
}

type Response<T> = { status: string; message: string; data: T }

export function useWhatsapp({ isLinking }: { isLinking: boolean }) {
  return useQuery({
    queryKey: WHATSAPP_QUERY_KEY,
    queryFn: async () => (await api.get<Response<WhatsappStatus>>('/whatsapp')).data.data,
    refetchInterval: ({ state }) => (isLinking && !state.data?.is_linked ? LINKING_POLL_MS : false),
    // The owner is in WhatsApp at that moment, often on the same phone
    refetchIntervalInBackground: true,
    retry: false,
  })
}

/** Asks for the code to type under Perangkat Tertaut in WhatsApp */
export const useLinkWhatsapp = () =>
  useMutation({
    mutationFn: async () =>
      (await api.post<Response<{ phone: string; code: string }>>('/whatsapp/link', undefined, { timeout: CODE_TIMEOUT_MS })).data.data,
  })

export function useUnlinkWhatsapp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete('/whatsapp'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: WHATSAPP_QUERY_KEY }),
  })
}
