import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { orderPromosOptions, type OrderPromoQuery } from '../../api/tradePromo'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

type OrderPromoInput = { query: OrderPromoQuery | null; /** Without a promo */ total: number }

/** The promo of a Sales Order while it is written. The server counts what comes off, the way it does when the order is saved */
export function useOrderPromo({ query, total }: OrderPromoInput) {
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [paysRest, setPaysRest] = useState(false)
  const current = JSON.stringify(query)
  const asked = useDebouncedValue(current)
  const askedQuery: OrderPromoQuery | null = JSON.parse(asked)
  const { data, isFetching } = useQuery({ ...orderPromosOptions(askedQuery ?? { company_id: '', customer_phone: '', items: [] }), enabled: askedQuery !== null, retry: false })

  const offers = query ? (data ?? []) : []
  const picked = offers.find(({ id, blocked, covered }) => id === pickedId && !blocked && covered > 0) ?? null
  const isShort = picked !== null && picked.covered < picked.full

  return {
    offers,
    picked,
    /** The limit does not cover all of it */
    isShort,
    paysRest: isShort && paysRest,
    setPaysRest,
    pick: (id: string | null) => {
      setPickedId(id)
      setPaysRest(false)
    },
    /** Without a promo, for what comes off */
    subtotal: total,
    total: picked ? (isShort && paysRest ? picked.full_total : picked.total) : total,
    /** The amounts were just changed, so what comes off is not known yet */
    isCounting: pickedId !== null && query !== null && (isFetching || asked !== current),
    payload: picked ? { trade_promo_id: picked.id, over_limit: isShort && paysRest ? ('self' as const) : ('limit' as const) } : {},
  }
}

export type OrderPromoState = ReturnType<typeof useOrderPromo>
