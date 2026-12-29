import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { customerCreditOptions } from '../../api/debt'
import type { PaymentTermsPayload } from '../../api/paymentTerms'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { applyFieldErrors } from '../../lib/apiError'
import { DEFAULT_TEMPO_DAYS, depositOf, isOnCredit, NEW_TERMS, termsProblem, toTermsPayload, type TermsDraft, type TermsField } from '../payment-terms/terms'

const MIN_PHONE_DIGITS = 9

type OrderTermsInput = {
  initial?: TermsDraft
  total: number
  /** Whose limit is checked */
  phone: string
  /** What this order already takes of that limit */
  ownDebt?: number
}

/** The terms of a Sales Order while they are written, with the limit of its customer */
export function useOrderTerms({ initial = NEW_TERMS, total, phone, ownDebt = 0 }: OrderTermsInput) {
  const [typed, setTyped] = useState(initial)
  const [errors, setErrors] = useState<Partial<Record<TermsField, string>>>({})
  const number = useDebouncedValue(phone.trim())
  const needsCredit = isOnCredit(typed)
  const { data } = useQuery({ ...customerCreditOptions(number), enabled: needsCredit && number.replace(/\D/g, '').length >= MIN_PHONE_DIGITS, retry: false })

  const credit = needsCredit && data ? { ...data, used: Math.max(0, data.used - ownDebt) } : null
  const draft = { ...typed, tempoDays: typed.tempoDays ?? credit?.tempo_days ?? DEFAULT_TEMPO_DAYS }
  const debt = total - (draft.term === 'deposit' ? depositOf(draft, total) : 0)

  const change = (next: TermsDraft) => {
    setErrors({})
    // Days nobody typed keep following the customer
    setTyped({ ...next, tempoDays: next.tempoDays === draft.tempoDays ? typed.tempoDays : next.tempoDays })
  }

  /** What is sent, or null when something is still wrong */
  const read = (): PaymentTermsPayload | null => {
    const problem = termsProblem(draft, total)
    setErrors(problem ? { [problem.field]: problem.message } : {})
    if (problem) return null
    return { ...toTermsPayload(draft, total), ...(draft.term === 'deposit' && { deposit_refundable: draft.isRefundable }) }
  }

  const showError = (field: string, message: string) => {
    if (field !== 'deposit_amount' && field !== 'tempo_days') return false
    setErrors({ [field]: message })
    return true
  }

  return {
    draft,
    change,
    errors,
    credit,
    debt,
    /** The customer may not owe this much */
    isOverLimit: credit !== null && credit.credit_limit - credit.used < debt,
    read,
    showError,
    /** Puts the answer of a failed save on its field, else returns it for above the form */
    readError: (error: unknown) => applyFieldErrors(error, showError),
  }
}

export type OrderTerms = ReturnType<typeof useOrderTerms>
