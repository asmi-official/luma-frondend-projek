import { usePaymentMethods } from '../../api/paymentMethod'
import { getActiveMethods, isQrisTest } from '../../pages/kasir/types'

/** One owner has one row per method, so every row fits on this page */
const KASIR_PAYMENT_METHODS_QUERY = { limit: 100 }

export function useKasirPaymentMethods() {
  const { data, isError, refetch } = usePaymentMethods(KASIR_PAYMENT_METHODS_QUERY)
  return {
    /** Undefined until loaded */
    activeMethods: data && getActiveMethods(data.data),
    /** QRIS goes to Midtrans Sandbox, so no real money comes in */
    isTestMode: isQrisTest(data?.data ?? []),
    isError: isError && !data,
    retry: () => void refetch(),
  }
}

export type KasirPaymentMethodsState = ReturnType<typeof useKasirPaymentMethods>
