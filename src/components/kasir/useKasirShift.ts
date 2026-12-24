import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { currentShiftOptions, type CashierShift } from '../../api/cashierShift'

/** The cashier's own open shift in this branch, and which of its two dialogs is showing */
export function useKasirShift(branchId: string) {
  const { data, isPending } = useQuery(currentShiftOptions(branchId))
  const [isOpening, setIsOpening] = useState(false)
  /** Kept apart from `data`, which is empty again as soon as the shift is closed, while its report is still showing */
  const [closing, setClosing] = useState<CashierShift | null>(null)

  return {
    current: data ?? null,
    isLoading: isPending,
    isOpening,
    startOpening: () => setIsOpening(true),
    closing,
    startClosing: () => setClosing(data ?? null),
    closeDialogs: () => {
      setIsOpening(false)
      setClosing(null)
    },
  }
}

export type KasirShiftState = ReturnType<typeof useKasirShift>
