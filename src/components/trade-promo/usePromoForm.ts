import { useState } from 'react'
import { saveTradePromo, type TradePromo, type TradePromoDetail } from '../../api/tradePromo'
import { applyFieldErrors } from '../../lib/apiError'
import { findProblems, newPromo, toDraft, toPayload, toPromoField, type PromoDraft, type PromoErrors } from './promoForm'
import { usePromoAction } from './usePromoAction'

/** A promo while it is written; `promo` is one that is changed before it became official */
export function usePromoForm(branchId: string, promo: TradePromo | null, onSaved: (promo: TradePromoDetail) => void) {
  const [draft, setDraft] = useState<PromoDraft>(() => (promo ? toDraft(promo) : newPromo()))
  const [errors, setErrors] = useState<PromoErrors>({})
  const [failure, setFailure] = useState<string | null>(null)
  const save = usePromoAction(saveTradePromo, onSaved)

  const change = (values: Partial<PromoDraft>) => {
    setDraft((current) => ({ ...current, ...values }))
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !(field in values))))
  }

  const submit = (as_draft: boolean) => {
    const problems = findProblems(draft)
    setErrors(problems)
    setFailure(Object.keys(problems).length > 0 ? 'Ada isian yang belum lengkap. Cek yang bertanda merah.' : null)
    if (Object.keys(problems).length > 0) return
    save.mutate(
      { ...toPayload(draft, branchId, as_draft), id: promo?.id },
      {
        onError: (error) => {
          const found: PromoErrors = {}
          setFailure(
            applyFieldErrors(error, (name, text) => {
              const field = toPromoField(name)
              if (field) found[field] = text
              return field !== null
            }),
          )
          setErrors(found)
        },
      },
    )
  }

  return { draft, change, errors, failure, submit, isSaving: save.isPending }
}

export type PromoFormState = Pick<ReturnType<typeof usePromoForm>, 'draft' | 'change' | 'errors'>
