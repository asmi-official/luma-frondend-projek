import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { waitingSharesOptions } from '../../api/bonusShare'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { sumAmounts } from './shareText'

const MIN_PHONE_DIGITS = 9

type WaitingSharesInput = { company_id: string | undefined; phone: string; /** Of the order, after its promo */ total: number; isEnabled?: boolean }

/** What was kept for this customer. All of it goes along with the order, unless the user leaves something out */
export function useWaitingShares({ company_id, phone, total, isEnabled = true }: WaitingSharesInput) {
  const [leftOut, setLeftOut] = useState<string[]>([])
  const customer_phone = useDebouncedValue(phone.trim())
  const isReady = isEnabled && Boolean(company_id) && customer_phone.replace(/\D/g, '').length >= MIN_PHONE_DIGITS
  const { data } = useQuery({ ...waitingSharesOptions({ company_id: company_id ?? '', customer_phone }), enabled: isReady, retry: false })

  // Another number that is being typed must not take along what belongs to the last one
  const shares = isReady && customer_phone === phone.trim() ? (data ?? []) : []
  const picked = shares.filter(({ id }) => !leftOut.includes(id))
  const discount = sumAmounts(picked)
  return {
    shares,
    isPicked: (id: string) => !leftOut.includes(id),
    toggle: (id: string) => setLeftOut((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id])),
    discount,
    subtotal: total,
    total: Math.max(0, total - discount),
    /** The customer has to pay something, so the money has to wait for a bigger order */
    isTooMuch: discount > 0 && discount >= total,
    payload: picked.length > 0 ? { bonus_share_ids: picked.map(({ id }) => id) } : {},
  }
}

export type WaitingShares = ReturnType<typeof useWaitingShares>
