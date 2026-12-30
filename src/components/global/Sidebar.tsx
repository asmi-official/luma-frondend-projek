import { Blocks, BookOpen, ChartPie, ClipboardList, Factory, FolderOpen, Handshake, Megaphone, MessageSquareText, ReceiptText, Scale, ShoppingBag, Truck, Undo2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useFlexParams, type FlexParam } from '../../api/flexParams'
import logo from '../../assets/logo.svg'
import { useAccess } from '../../hooks/useAccess'
import { useSupplyChain } from '../../hooks/useSupplyChain'
import { canOpenMenu, isPathInside, menuTitle, routeByLabel } from '../../lib/menuAccess'
import BoxIcon from '../../icon/BoxIcon'
import BriefcaseBusinessIcon from '../../icon/BriefcaseBusinessIcon'
import Building2Icon from '../../icon/Building2Icon'
import CalendarClockIcon from '../../icon/CalendarClockIcon'
import ChevronDownIcon from '../../icon/ChevronDownIcon'
import CloseIcon from '../../icon/CloseIcon'
import CreditCardIcon from '../../icon/CreditCardIcon'
import FileTextIcon from '../../icon/FileTextIcon'
import FolderCogIcon from '../../icon/FolderCogIcon'
import HistoryIcon from '../../icon/HistoryIcon'
import ImagesIcon from '../../icon/ImagesIcon'
import LayoutGridIcon from '../../icon/LayoutGridIcon'
import MessageCircleQuestionIcon from '../../icon/MessageCircleQuestionIcon'
import Package2Icon from '../../icon/Package2Icon'
import PercentIcon from '../../icon/PercentIcon'
import PlugZapIcon from '../../icon/PlugZapIcon'
import Share2Icon from '../../icon/Share2Icon'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import TagsIcon from '../../icon/TagsIcon'
import UsersRoundIcon from '../../icon/UsersRoundIcon'
import BranchSwitcher from './BranchSwitcher'
import WalletIcon from '../../icon/WalletIcon'
import WandSparklesIcon from '../../icon/WandSparklesIcon'

type IconComponent = (props: { size?: number; className?: string }) => React.JSX.Element

// Luma's own icons use a 1px line; lucide's default is thicker at this size
const LUCIDE_STROKE = 1.35
const BlocksIcon: IconComponent = (props) => <Blocks strokeWidth={LUCIDE_STROKE} {...props} />
const BookOpenIcon: IconComponent = (props) => <BookOpen strokeWidth={LUCIDE_STROKE} {...props} />
const FolderOpenIcon: IconComponent = (props) => <FolderOpen strokeWidth={LUCIDE_STROKE} {...props} />
const ClipboardListIcon: IconComponent = (props) => <ClipboardList strokeWidth={LUCIDE_STROKE} {...props} />
const MegaphoneIcon: IconComponent = (props) => <Megaphone strokeWidth={LUCIDE_STROKE} {...props} />
const ChartPieIcon: IconComponent = (props) => <ChartPie strokeWidth={LUCIDE_STROKE} {...props} />
const FactoryIcon: IconComponent = (props) => <Factory strokeWidth={LUCIDE_STROKE} {...props} />
const ShoppingBagIcon: IconComponent = (props) => <ShoppingBag strokeWidth={LUCIDE_STROKE} {...props} />
const HandshakeIcon: IconComponent = (props) => <Handshake strokeWidth={LUCIDE_STROKE} {...props} />
const ReceiptTextIcon: IconComponent = (props) => <ReceiptText strokeWidth={LUCIDE_STROKE} {...props} />
const ScaleIcon: IconComponent = (props) => <Scale strokeWidth={LUCIDE_STROKE} {...props} />
const TruckIcon: IconComponent = (props) => <Truck strokeWidth={LUCIDE_STROKE} {...props} />
const Undo2Icon: IconComponent = (props) => <Undo2 strokeWidth={LUCIDE_STROKE} {...props} />
const MessageSquareTextIcon: IconComponent = (props) => <MessageSquareText strokeWidth={LUCIDE_STROKE} {...props} />

const iconByLabel: Record<string, IconComponent> = {
  Dashboard: LayoutGridIcon,
  Kasir: ShoppingCartIcon,
  'Order Customer': ClipboardListIcon,
  'Sales Order': FileTextIcon,
  Produksi: FactoryIcon,
  'Purchase Order': ShoppingBagIcon,
  Return: Undo2Icon,
  'Debit & Credit Note': ReceiptTextIcon,
  'Hutang Piutang': ScaleIcon,
  'Riwayat Transaksi': HistoryIcon,
  Produk: Package2Icon,
  Inventory: BoxIcon,
  Pengeluaran: WalletIcon,
  'Data Master': FolderCogIcon,
  'Luma AI': WandSparklesIcon,
  'AI Connect': PlugZapIcon,
  'Chat AI': MessageSquareTextIcon,
  'Luma MCP': BlocksIcon,
  Pemasaran: MegaphoneIcon,
  'Brief & Aset': FileTextIcon,
  'Pustaka Aset': FolderOpenIcon,
  Konten: ImagesIcon,
  'Kategori Konten': TagsIcon,
  'Jadwal Tayang': CalendarClockIcon,
  Audiens: ChartPieIcon,
  'Akun Sosial Media': Share2Icon,
  Karyawan: BriefcaseBusinessIcon,
  Cabang: Building2Icon,
  'Bantuan & Feedback': MessageCircleQuestionIcon,
  Kategori: TagsIcon,
  Supplier: TruckIcon,
  'Role Pengguna': UsersRoundIcon,
  'Metode Pembayaran': CreditCardIcon,
  'Promo & Kesepakatan': HandshakeIcon,
  'Event Promo': PercentIcon,
  'Event & Promo': PercentIcon,
}

const defaultIcon = FolderCogIcon

function toRoute(label: string) {
  return (
    routeByLabel[label] ??
    `/${label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}`
  )
}

type MenuNode = {
  id: string
  label: string
  to: string
  icon: IconComponent
  children: MenuNode[]
}

type MenuGroup = {
  id: string
  title: string
  items: MenuNode[]
}

const defaultMenuTree: {
  standaloneItems: MenuNode[]
  groups: MenuGroup[]
} = {
  standaloneItems: [
    { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: LayoutGridIcon, children: [] },
    { id: 'help', label: 'Bantuan & Feedback', to: '/bantuan', icon: MessageCircleQuestionIcon, children: [] },
  ],
  groups: [
    {
      id: 'transactions',
      title: 'Transaksi',
      items: [
        { id: 'cashier', label: 'Kasir', to: '/kasir', icon: ShoppingCartIcon, children: [] },
        { id: 'customer-order', label: 'Order Customer', to: '/order-customer', icon: ClipboardListIcon, children: [] },
        { id: 'history', label: 'Riwayat Transaksi', to: '/riwayat-transaksi', icon: HistoryIcon, children: [] },
      ],
    },
    {
      id: 'supply-chain',
      title: 'Supply Chain',
      items: [
        { id: 'sales-order', label: 'Sales Order', to: '/sales-order', icon: FileTextIcon, children: [] },
        { id: 'production', label: 'Produksi', to: '/produksi', icon: FactoryIcon, children: [] },
        { id: 'purchase-order', label: 'Purchase Order', to: '/purchase-order', icon: ShoppingBagIcon, children: [] },
        { id: 'return', label: 'Return', to: '/return', icon: Undo2Icon, children: [] },
        { id: 'debit-note', label: 'Debit & Credit Note', to: '/debit-credit-note', icon: ReceiptTextIcon, children: [] },
        { id: 'debts', label: 'Hutang Piutang', to: '/hutang-piutang', icon: ScaleIcon, children: [] },
        { id: 'supplier', label: 'Supplier', to: '/data-master/supplier', icon: TruckIcon, children: [] },
      ],
    },
    {
      id: 'business',
      title: 'Bisnis',
      items: [
        { id: 'product', label: 'Produk', to: '/product', icon: Package2Icon, children: [] },
        { id: 'inventory', label: 'Inventory', to: '/inventory', icon: BoxIcon, children: [] },
        { id: 'expense', label: 'Pengeluaran', to: '/pengeluaran', icon: WalletIcon, children: [] },
        {
          id: 'data-master',
          label: 'Data Master',
          to: '/data-master',
          icon: FolderCogIcon,
          children: [
            { id: 'category', label: 'Kategori', to: '/data-master/kategori', icon: TagsIcon, children: [] },
            { id: 'trade-promo', label: 'Promo & Kesepakatan', to: '/data-master/promo-kesepakatan', icon: HandshakeIcon, children: [] },
            { id: 'role', label: 'Role Pengguna', to: '/data-master/role-pengguna', icon: UsersRoundIcon, children: [] },
            { id: 'payment', label: 'Metode Pembayaran', to: '/data-master/metode-pembayaran', icon: CreditCardIcon, children: [] },
          ],
        },
        {
          id: 'marketing',
          label: 'Pemasaran',
          to: '/pemasaran',
          icon: MegaphoneIcon,
          children: [
            { id: 'marketing-brief', label: 'Brief & Aset', to: '/pemasaran/brief', icon: FileTextIcon, children: [] },
            { id: 'marketing-content', label: 'Konten', to: '/pemasaran/konten', icon: ImagesIcon, children: [] },
            { id: 'marketing-schedule', label: 'Jadwal Tayang', to: '/pemasaran/jadwal', icon: CalendarClockIcon, children: [] },
            { id: 'marketing-social', label: 'Akun Sosial Media', to: '/pemasaran/akun-sosial-media', icon: Share2Icon, children: [] },
          ],
        },
      ],
    },
    {
      id: 'analysis',
      title: 'Analisis',
      items: [
        {
          id: 'luma-ai',
          label: 'Luma AI',
          to: '/luma-ai',
          icon: WandSparklesIcon,
          children: [
            { id: 'ai-connect', label: 'AI Connect', to: '/luma-ai/ai-connect', icon: PlugZapIcon, children: [] },
          ],
        },
      ],
    },
    {
      id: 'management',
      title: 'Pengelolaan',
      items: [
        { id: 'employee', label: 'Karyawan', to: '/karyawan', icon: BriefcaseBusinessIcon, children: [] },
        { id: 'branch', label: 'Cabang', to: '/cabang', icon: Building2Icon, children: [] },
      ],
    },
  ],
}

// Menu rows have no position column, and the seeded rows share one created_at, so the database returns them
// in no fixed order and a menu added later jumps to the top (the API sorts by created_at desc). Known labels
// get a fixed place here; an unknown label goes after them, in API order (the sort is stable).
const MENU_POSITION = [
  'Dashboard',
  'TRANSAKSI',
  'Kasir',
  'Order Customer',
  'Riwayat Transaksi',
  'SUPPLY CHAIN',
  'Sales Order',
  'Produksi',
  'Purchase Order',
  'Return',
  'Debit & Credit Note',
  'Hutang Piutang',
  'Supplier',
  'BISNIS',
  'Produk',
  'Inventory',
  'Data Master',
  'Kategori',
  'Role Pengguna',
  'Metode Pembayaran',
  'Event Promo',
  'Event & Promo',
  'Promo & Kesepakatan',
  'Pengeluaran',
  'PEMASARAN',
  'Brief & Aset',
  'Pustaka Aset',
  'Konten',
  'Kategori Konten',
  'Jadwal Tayang',
  'Audiens',
  'Evaluasi',
  'Iklan',
  'Akun Sosial Media',
  'ANALISIS',
  'Luma AI',
  'AI Connect',
  'PENGELOLAAN',
  'Karyawan',
  'Cabang',
  'Bantuan & Feedback',
]

function menuPosition(label: string) {
  const index = MENU_POSITION.indexOf(label)
  return index === -1 ? Number.MAX_SAFE_INTEGER : index
}

function byMenuPosition(a: FlexParam, b: FlexParam) {
  return menuPosition(a.value_param) - menuPosition(b.value_param)
}

function buildMenuTree(flexParams: FlexParam[]) {
  const childrenByHeaderId = new Map<string, FlexParam[]>()

  for (const row of [...flexParams].sort(byMenuPosition)) {
    if (row.header_id === null) continue
    const siblings = childrenByHeaderId.get(row.header_id) ?? []
    siblings.push(row)
    childrenByHeaderId.set(row.header_id, siblings)
  }

  const toMenuNode = (row: FlexParam): MenuNode => ({
    id: row.id,
    label: row.value_param,
    to: toRoute(row.value_param),
    icon: iconByLabel[row.value_param] ?? defaultIcon,
    children: (childrenByHeaderId.get(row.id) ?? []).map(toMenuNode),
  })

  // A group section (e.g. "BISNIS") is a root row that has children,
  // distinguishing it from a standalone top-level item (e.g. "Dashboard").
  const groupRows = flexParams
    .filter((row) => row.header_id === null && childrenByHeaderId.has(row.id))
    .sort(byMenuPosition)
  const groupIds = new Set(groupRows.map((row) => row.id))

  const standaloneItems: MenuNode[] = flexParams
    .filter((row) => row.header_id === null && !groupIds.has(row.id))
    .sort(byMenuPosition)
    .map(toMenuNode)

  const groups: MenuGroup[] = groupRows.map((row) => ({
    id: row.id,
    title: row.value_param,
    items: (childrenByHeaderId.get(row.id) ?? []).map(toMenuNode),
  }))

  return { standaloneItems, groups: nestMarketingInBusiness(groups) }
}

// These are not menu rows in the database: they are added under "Luma AI" for the Owner only (the server
// refuses anyone else), and left out for other roles even when the database has them.
const OWNER_AI_MENUS: MenuNode[] = [
  { id: 'ai-chat', label: 'Chat AI', to: '/luma-ai/chat', icon: MessageSquareTextIcon, children: [] },
  { id: 'luma-mcp', label: 'Luma MCP', to: '/luma-ai/mcp', icon: BlocksIcon, children: [] },
]

// Not a menu row either: a role never has to be given the guide
const GUIDE_MENU: MenuNode = { id: 'guide', label: 'Panduan', to: routeByLabel.Panduan, icon: BookOpenIcon, children: [] }

function withOwnerMenus(tree: typeof defaultMenuTree, isOwner: boolean): typeof defaultMenuTree {
  const fix = (items: MenuNode[]): MenuNode[] =>
    items.map((item) => {
      const children = item.children.filter((child) => !OWNER_AI_MENUS.some(({ label }) => label === child.label))
      if (item.label === 'Luma AI' && isOwner) children.push(...OWNER_AI_MENUS)
      return { ...item, children: fix(children) }
    })
  return { standaloneItems: fix(tree.standaloneItems), groups: tree.groups.map((group) => ({ ...group, items: fix(group.items) })) }
}

// PEMASARAN is its own root section in the database (role permissions point at its menus), but the sidebar
// shows it as a "Pemasaran" dropdown under BISNIS, like Data Master.
function nestMarketingInBusiness(groups: MenuGroup[]) {
  const marketing = groups.find((group) => group.title.toUpperCase() === 'PEMASARAN')
  const business = groups.find((group) => group.title.toUpperCase() === 'BISNIS')
  if (!marketing || !business) return groups

  const marketingItem: MenuNode = {
    id: marketing.id,
    label: 'Pemasaran',
    to: '/pemasaran',
    icon: MegaphoneIcon,
    children: marketing.items,
  }

  return groups
    .filter((group) => group !== marketing)
    .map((group) => (group === business ? { ...group, items: [...group.items, marketingItem] } : group))
}

// Keeps the menus the user may open, and the sections that still have one
function filterByAccess(tree: typeof defaultMenuTree, menus: string[] | null): typeof defaultMenuTree {
  const keep = (items: MenuNode[]): MenuNode[] =>
    items.flatMap((item) => {
      if (item.children.length === 0) return canOpenMenu(menus, item.label) ? [item] : []
      const children = keep(item.children)
      return children.length > 0 ? [{ ...item, children }] : []
    })
  return {
    standaloneItems: keep(tree.standaloneItems),
    groups: tree.groups
      .map((group) => ({ ...group, items: keep(group.items) }))
      .filter((group) => group.items.length > 0),
  }
}

// Only for branches that supply other businesses. The rest of SUPPLY CHAIN is about buying, which every branch does
const SUPPLIER_MENUS = ['Sales Order', 'Produksi', 'Debit & Credit Note', 'Promo & Kesepakatan']

const withoutSupplierItems = (items: MenuNode[]) => items.filter(({ label }) => !SUPPLIER_MENUS.includes(label))

const withoutSupplierMenus = (groups: MenuGroup[]) =>
  groups
    .map((group) => ({ ...group, items: withoutSupplierItems(group.items).map((item) => ({ ...item, children: withoutSupplierItems(item.children) })) }))
    .filter((group) => group.items.length > 0)

// Links and dropdowns share one row style, so their icons and labels line up
const ROW_CLASS = 'flex h-10 w-full items-center gap-3 rounded-xl px-3 transition-colors'

function MenuLink({ item, isActive }: { item: MenuNode; isActive: boolean }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      className={`${ROW_CLASS} no-underline ${isActive ? 'bg-[#edeffb]' : 'hover:bg-[#f7f8fc]'}`}
    >
      <Icon size={18} className={`shrink-0 ${isActive ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`} />
      <span className={`truncate text-sm ${isActive ? 'font-medium text-[#4e5bd6]' : 'font-normal text-[#6a7789]'}`}>
        {menuTitle(item.label)}
      </span>
    </Link>
  )
}

function hasActiveDescendant(item: MenuNode, pathname: string): boolean {
  return item.children.some(
    (child) => isPathInside(pathname, child.to) || hasActiveDescendant(child, pathname),
  )
}

function ExpandableMenuItem({ item, pathname }: { item: MenuNode; pathname: string }) {
  const isChildActive = hasActiveDescendant(item, pathname)
  const [isManuallyExpanded, setIsManuallyExpanded] = useState(false)
  const isExpanded = isManuallyExpanded || isChildActive
  const Icon = item.icon

  return (
    <div className="flex w-full flex-col gap-1">
      <button
        type="button"
        onClick={() => setIsManuallyExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className={`${ROW_CLASS} hover:bg-[#f7f8fc]`}
      >
        <Icon size={18} className="shrink-0 text-[#6a7789]" />
        <span className="flex-1 truncate text-left text-sm font-normal text-[#6a7789]">{item.label}</span>
        <ChevronDownIcon size={16} className={`shrink-0 text-[#6a7789] transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="ml-5 flex flex-col gap-0.5 border-l border-[#edeff4] pl-2">
          {item.children.map((child) =>
            child.children.length > 0 ? (
              <ExpandableMenuItem key={child.id} item={child} pathname={pathname} />
            ) : (
              <SubmenuLink key={child.id} item={child} isActive={isPathInside(pathname, child.to)} />
            ),
          )}
        </div>
      )}
    </div>
  )
}

function SubmenuLink({ item, isActive }: { item: MenuNode; isActive: boolean }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 no-underline transition-colors ${isActive ? 'bg-[#edeffb]' : 'hover:bg-[#f7f8fc]'}`}
    >
      <Icon size={16} className={`shrink-0 ${isActive ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`} />
      <span className={`flex-1 truncate text-[13px] ${isActive ? 'font-medium text-[#4e5bd6]' : 'font-normal text-[#6a7789]'}`}>
        {menuTitle(item.label)}
      </span>
    </Link>
  )
}

type SidebarProps = {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation()

  const { isLoading: isAccessLoading, isOwner, menus } = useAccess()

  const hasSupplyChain = useSupplyChain()

  const { data } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: 'MENU_APP_LUMA' },
      { key: 'active', operator: 'equal', value: true },
    ],
    limit: 100,
  })

  const menuTree = withOwnerMenus(data?.data?.length ? buildMenuTree(data.data) : defaultMenuTree, isOwner)
  // Until the profile is loaded only the menus open to everyone are shown, so none appears and then disappears
  const { standaloneItems, groups: allowedGroups } = filterByAccess(menuTree, isAccessLoading ? [] : menus)
  const groups = hasSupplyChain ? allowedGroups : withoutSupplierMenus(allowedGroups)
  const topItems = standaloneItems.filter((item) => item.label !== 'Bantuan & Feedback')
  const bottomItems = [GUIDE_MENU, ...standaloneItems.filter((item) => item.label === 'Bantuan & Feedback')]

  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[260px] shrink-0 flex-col border-r border-[#f0f1f5] bg-[#fdfeff] transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex w-full flex-col items-start px-4 pt-6">
          <div className="flex w-full items-center justify-between">
            <img src={logo} alt="Luma" className="h-[39px] w-[90px]" />
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f7f8fc] lg:hidden"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <BranchSwitcher onSwitch={onClose} />

          <div className="mt-4 h-px w-full bg-[#f0f1f5]" />
        </div>

        <nav className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-4 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {topItems.map((item) => (
            <div key={item.id} className="w-full pt-4">
              {item.children.length > 0 ? (
                <ExpandableMenuItem item={item} pathname={location.pathname} />
              ) : (
                <MenuLink item={item} isActive={isPathInside(location.pathname, item.to)} />
              )}
            </div>
          ))}

          {groups.map((group) => (
            <div key={group.id} className="w-full pt-4">
              <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[1.05px] text-[#b0b7c3]">
                {group.title}
              </p>
              <div className="flex w-full flex-col gap-0.5">
                {group.items.map((item) =>
                  item.children.length > 0 ? (
                    <ExpandableMenuItem key={item.id} item={item} pathname={location.pathname} />
                  ) : (
                    <MenuLink key={item.id} item={item} isActive={isPathInside(location.pathname, item.to)} />
                  ),
                )}
              </div>
            </div>
          ))}

          <div className="mt-4 h-px w-full bg-[#f0f1f5]" />

          <div className="flex w-full flex-col gap-0.5 pt-4">
            {bottomItems.map((item) => (
              <MenuLink key={item.id} item={item} isActive={isPathInside(location.pathname, item.to)} />
            ))}
          </div>
        </nav>
      </aside>
    </>
  )
}
