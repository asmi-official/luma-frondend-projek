import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { waitingSharesOptions } from '../../api/bonusShare'
import { customerBalancesOptions } from '../../api/creditNote'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { sumAmounts } from './shareText'

const MIN_PHONE_DIGITS = 9

type WaitingSharesInput = { company_id: string | undefined; phone: string; /** Of the order, after its promo */ total: number; isEnabled?: boolean }

/**
 * What was kept for this customer: bonuses from purchase orders and the balance of credit notes. All of it goes along
 * with the order, unless the user leaves something out. The balance takes what is left after the promo and the bonus money
 */
export function useWaitingShares({ company_id, phone, total, isEnabled = true }: WaitingSharesInput) {
  const [leftOut, setLeftOut] = useState<string[]>([])
  const customer_phone = useDebouncedValue(phone.trim())
  const isReady = isEnabled && Boolean(company_id) && customer_phone.replace(/\D/g, '').length >= MIN_PHONE_DIGITS
  const query = { company_id: company_id ?? '', customer_phone }
  const { data } = useQuery({ ...waitingSharesOptions(query), enabled: isReady, retry: false })
  // An employee without the menu of credit notes still sees the bonuses
  const balanceQuery = useQuery({ ...customerBalancesOptions(query), enabled: isReady, retry: false })

  // Another number that is being typed must not take along what belongs to the last one
  const isSame = isReady && customer_phone === phone.trim()
  const shares = isSame ? (data ?? []) : []
  const balances = isSame ? (balanceQuery.data ?? []) : []
  const isPicked = (id: string) => !leftOut.includes(id)
  const discount = sumAmounts(shares.filter(({ id }) => isPicked(id)))
  const afterDiscount = Math.max(0, total - discount)
  const pickedBalances = balances.filter(({ id }) => isPicked(id))
  const balance = Math.min(afterDiscount, pickedBalances.reduce((sum, { rest }) => sum + rest, 0))
  const pickedShares = shares.filter(({ id }) => isPicked(id))
  return {
    shares,
    balances,
    isPicked,
    toggle: (id: string) => setLeftOut((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id])),
    discount,
    balance,
    subtotal: total,
    total: afterDiscount - balance,
    /** The customer has to pay something, so the bonus money has to wait for a bigger order. A balance may cover all of it */
    isTooMuch: discount > 0 && discount >= total,
    payload: {
      ...(pickedShares.length > 0 && { bonus_share_ids: pickedShares.map(({ id }) => id) }),
      ...(balance > 0 && { credit_note_ids: pickedBalances.map(({ id }) => id) }),
    },
  }
}

export type WaitingShares = ReturnType<typeof useWaitingShares>
