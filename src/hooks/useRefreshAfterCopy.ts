import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useRunningCopies } from '../api/copyJob'
import { FLEX_PARAMS_QUERY_KEY } from '../api/flexParams'
import { NOTIFICATIONS_QUERY_KEY } from '../api/notification'
import { PRODUCTS_QUERY_KEY } from '../api/product'
import { canOpenMenu } from '../lib/menuAccess'
import { useAccess } from './useAccess'

/** Used once, in the top bar: whatever page is open when a copy ends, its result and the new rows appear */
export function useRefreshAfterCopy() {
  const queryClient = useQueryClient()
  const { isLoading, menus } = useAccess()
  const { data } = useRunningCopies(!isLoading && (canOpenMenu(menus, 'Produk') || canOpenMenu(menus, 'Kategori')))
  const previousIds = useRef<string[]>([])

  useEffect(() => {
    if (!data) return
    const ids = data.map((copy) => copy.id)
    const hasEnded = previousIds.current.some((id) => !ids.includes(id))
    previousIds.current = ids
    if (!hasEnded) return
    // Products show the name of their category, so both lists can change
    for (const queryKey of [NOTIFICATIONS_QUERY_KEY, PRODUCTS_QUERY_KEY, FLEX_PARAMS_QUERY_KEY]) {
      void queryClient.invalidateQueries({ queryKey })
    }
  }, [data, queryClient])
}
