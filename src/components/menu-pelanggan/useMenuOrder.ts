import { useState } from 'react'
import type { CustomerMenu } from '../../api/customerMenu'
import { summarizeOrder, withQuantity, type MenuQuantities } from './menuOrder'

// Private browsing can refuse storage; the order then only lives as long as the page
function readSaved(key: string): MenuQuantities {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? '{}') as MenuQuantities
  } catch {
    return {}
  }
}

function save(key: string, quantities: MenuQuantities) {
  try {
    sessionStorage.setItem(key, JSON.stringify(quantities))
  } catch {
    // The order still works on screen
  }
}

/** What the customer picked at one branch, kept in this tab so a reload does not lose it */
export function useMenuOrder(branchId: string, { branch, products }: CustomerMenu) {
  const storageKey = `luma-menu-order:${branchId}`
  const [quantities, setQuantities] = useState(() => readSaved(storageKey))

  const update = (next: MenuQuantities) => {
    setQuantities(next)
    save(storageKey, next)
  }

  return {
    ...summarizeOrder(products, quantities, branch.tax_rate),
    taxRate: branch.tax_rate,
    quantityOf: (productId: string) => quantities[productId] ?? 0,
    setQuantity: (productId: string, quantity: number) => update(withQuantity(quantities, productId, quantity)),
    clear: () => update({}),
  }
}

export type MenuOrder = ReturnType<typeof useMenuOrder>
