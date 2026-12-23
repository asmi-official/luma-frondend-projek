import { useState } from 'react'
import ActionMenu, { type ActionMenuItem } from './ActionMenu'

type RowActionMenuProps = {
  items: ActionMenuItem[]
  ariaLabel: string
}

/** An ActionMenu that keeps its own open state, so a row and its phone card never open together */
export default function RowActionMenu({ items, ariaLabel }: RowActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  return <ActionMenu isOpen={isOpen} onToggle={() => setIsOpen((prev) => !prev)} items={items} ariaLabel={ariaLabel} />
}
