import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/axios'
import { PAYMENT_METHODS_QUERY_KEY } from './paymentMethod'

export const PAYMENT_GATEWAY_QUERY_KEY = ['payment-gateway']

/** sandbox = test payments without real money */
export type GatewayEnvironment = 'sandbox' | 'production'

export type PaymentGateway = {
  id: string
  environment: GatewayEnvironment
  /** Used for new payments; at most one of the two */
  is_active: boolean
  is_connected: boolean
  merchant_id: string
  client_key: string
}

export type PaymentGatewayPayload = {
  environment: GatewayEnvironment
  merchant_id: string
  client_key: string
  server_key: string
}

type Response<T> = { status: string; message: string; data: T }

/** The keys of every mode that was connected; the server key only comes back masked */
async function getPaymentGateways() {
  const { data } = await api.get<Response<{ gateways: PaymentGateway[] }>>('/payment-gateway')
  return data.data.gateways
}

export function usePaymentGateways(enabled = true) {
  return useQuery({ queryKey: PAYMENT_GATEWAY_QUERY_KEY, queryFn: getPaymentGateways, enabled })
}

/** The payment methods carry the mode that is used, so they are read again too */
function useGatewayMutation<T>(mutationFn: (variables: T) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PAYMENT_GATEWAY_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: PAYMENT_METHODS_QUERY_KEY })
    },
  })
}

/** Connects a mode, or replaces the keys of one that is connected */
export const useSavePaymentGateway = () =>
  useGatewayMutation(({ isConnected, ...payload }: PaymentGatewayPayload & { isConnected: boolean }) =>
    isConnected ? api.put('/payment-gateway', payload) : api.post('/payment-gateway', payload),
  )

export const useActivatePaymentGateway = () =>
  useGatewayMutation((environment: GatewayEnvironment) => api.put('/payment-gateway/active', { environment }))
