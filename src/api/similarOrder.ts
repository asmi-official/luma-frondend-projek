import { queryOptions } from '@tanstack/react-query'
import { api } from '../lib/axios'

/** A recent purchase order of the branch with goods of the same name */
export type SimilarOrder = { po_no: string; supplier_name: string; status: string; is_paid: boolean; items: string[] }

/** Each menu asks through its own path, because who writes there may not open Purchase Order */
const PATHS = { inventory: '/inventories/batches/similar-orders', purchases: '/purchases/similar-orders' }
export type SimilarOrderSource = keyof typeof PATHS

export const similarOrdersOptions = (from: SimilarOrderSource, query: { company_id: string; name: string[] }) =>
  queryOptions({
    queryKey: ['similar-orders', from, query],
    // Repeated as name=a&name=b, the way the API reads a list
    queryFn: async () => (await api.get<{ data: SimilarOrder[] }>(PATHS[from], { params: query, paramsSerializer: { indexes: null } })).data.data,
  })
