import { useState } from 'react'
import { saveSupplierAgreement, type SupplierAgreement } from '../../api/supplierAgreement'
import { applyFieldErrors } from '../../lib/apiError'
import { findProblems, toDraft, toPricePayload, type AgreementDraft, type AgreementErrors } from './agreementForm'
import { useAgreementAction } from './useAgreementAction'

/** The API names a problem of one product prices[2].price; it is shown below the list */
const toField = (name: string) => (name.startsWith('prices') ? 'prices' : (['supplier_id', 'starts_on', 'ends_on', 'proof', 'name', 'max_amount'] as const).find((field) => field === name))

/** An agreement while it is written; `agreement` is one the supplier did not agree to yet */
export function useAgreementForm(kind: SupplierAgreement['kind'], branchId: string, agreement: SupplierAgreement | null, onSaved: (agreement: SupplierAgreement) => void) {
  const [draft, setDraft] = useState<AgreementDraft>(() => toDraft(agreement))
  const [errors, setErrors] = useState<AgreementErrors>({})
  const [failure, setFailure] = useState<string | null>(null)
  const save = useAgreementAction(saveSupplierAgreement, onSaved)

  const change = (values: Partial<AgreementDraft>) => {
    setDraft((current) => ({ ...current, ...values }))
    const changed = Object.keys(values).map((field) => (field === 'lines' ? 'prices' : field === 'isLimited' ? 'max_amount' : field))
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !changed.includes(field))))
  }

  const submit = (as_draft: boolean) => {
    const problems = findProblems(kind, draft)
    setErrors(problems)
    setFailure(Object.keys(problems).length > 0 ? 'Ada isian yang belum lengkap. Cek yang bertanda merah.' : null)
    if (Object.keys(problems).length > 0) return
    const { supplier_id, starts_on, ends_on, proof, lines, name, isLimited, max_amount } = draft
    const terms = kind === 'price' ? { kind, prices: lines.map(toPricePayload) } : { kind, name: name.trim(), max_amount: isLimited ? max_amount : null }
    save.mutate(
      { ...terms, id: agreement?.id, company_id: branchId, supplier_id, starts_on, ends_on, proof: proof?.file, as_draft },
      {
        onError: (error) => {
          const found: AgreementErrors = {}
          setFailure(
            applyFieldErrors(error, (name, text) => {
              const field = toField(name)
              if (field) found[field] = text
              return Boolean(field)
            }),
          )
          setErrors(found)
        },
      },
    )
  }

  return { draft, change, errors, failure, submit, isSaving: save.isPending }
}

export type AgreementFormState = Pick<ReturnType<typeof useAgreementForm>, 'draft' | 'change' | 'errors'>
