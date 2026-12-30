import { Link } from 'react-router-dom'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, menuTitle, routeByLabel } from '../../lib/menuAccess'

type MenuLinkProps = {
  /** Menu name, a key of routeByLabel */
  menu: string
  /** `text` inside a sentence, `button` for the next step to take */
  variant?: 'text' | 'button'
}

const BUTTON_CLASS =
  'inline-flex h-9 items-center self-start rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-3 text-xs font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]'

/** Leads to the menu where the user continues. Without access to it, a sentence keeps the plain name and the button is left out. */
export default function MenuLink({ menu, variant = 'text' }: MenuLinkProps) {
  const { isLoading, menus } = useAccess()
  const canOpen = !isLoading && canOpenMenu(menus, menu)

  if (variant === 'button') {
    return canOpen ? (
      <Link to={routeByLabel[menu]} className={BUTTON_CLASS}>
        Buka {menuTitle(menu)}
      </Link>
    ) : null
  }
  return canOpen ? (
    <Link to={routeByLabel[menu]} className="font-semibold text-[#4e5bd6] underline underline-offset-2 hover:text-[#3f4bc0]">
      menu {menuTitle(menu)}
    </Link>
  ) : (
    <>menu {menuTitle(menu)}</>
  )
}
