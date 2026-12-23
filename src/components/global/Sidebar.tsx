import { FolderOpen, Megaphone, MessageSquareText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCompanyDetail } from '../../api/companies'
import { useFlexParams, type FlexParam } from '../../api/flexParams'
import logo from '../../assets/logo.svg'
import { useAuthStore } from '../../store/authStore'
import BoxIcon from '../../icon/BoxIcon'
import BriefcaseBusinessIcon from '../../icon/BriefcaseBusinessIcon'
import Building2Icon from '../../icon/Building2Icon'
import CalendarClockIcon from '../../icon/CalendarClockIcon'
import ChartColumnIncreasingIcon from '../../icon/ChartColumnIncreasingIcon'
import ChevronDownIcon from '../../icon/ChevronDownIcon'
import ChevronUpIcon from '../../icon/ChevronUpIcon'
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
import WalletIcon from '../../icon/WalletIcon'
import WandSparklesIcon from '../../icon/WandSparklesIcon'

type IconComponent = (props: { size?: number; className?: string }) => React.JSX.Element

const FolderOpenIcon: IconComponent = (props) => <FolderOpen {...props} />
const MegaphoneIcon: IconComponent = (props) => <Megaphone {...props} />
const MessageSquareTextIcon: IconComponent = (props) => <MessageSquareText {...props} />

const iconByLabel: Record<string, IconComponent> = {
  Dashboard: LayoutGridIcon,
  Kasir: ShoppingCartIcon,
  'Riwayat Transaksi': HistoryIcon,
  Produk: Package2Icon,
  Inventory: BoxIcon,
  Pengeluaran: WalletIcon,
  'Data Master': FolderCogIcon,
  'Luma AI': WandSparklesIcon,
  'AI Connect': PlugZapIcon,
  'Analis AI': MessageSquareTextIcon,
  Pemasaran: MegaphoneIcon,
  'Brief & Aset': FileTextIcon,
  'Pustaka Aset': FolderOpenIcon,
  Konten: ImagesIcon,
  'Kategori Konten': TagsIcon,
  'Jadwal Tayang': CalendarClockIcon,
  'Akun Sosial Media': Share2Icon,
  Laporan: ChartColumnIncreasingIcon,
  Karyawan: BriefcaseBusinessIcon,
  Cabang: Building2Icon,
  'Bantuan & Feedback': MessageCircleQuestionIcon,
  Kategori: TagsIcon,
  'Role Pengguna': UsersRoundIcon,
  'Metode Pembayaran': CreditCardIcon,
  'Event Promo': PercentIcon,
  'Event & Promo': PercentIcon,
}

const routeByLabel: Record<string, string> = {
  Dashboard: '/',
  Kasir: '/kasir',
  'Riwayat Transaksi': '/riwayat-transaksi',
  Produk: '/product',
  Inventory: '/inventory',
  Pengeluaran: '/pengeluaran',
  'Data Master': '/data-master',
  'Luma AI': '/luma-ai',
  'AI Connect': '/luma-ai/ai-connect',
  'Analis AI': '/luma-ai/analis',
  'Brief & Aset': '/pemasaran/brief',
  'Pustaka Aset': '/pemasaran/pustaka-aset',
  Konten: '/pemasaran/konten',
  'Kategori Konten': '/pemasaran/kategori-konten',
  'Jadwal Tayang': '/pemasaran/jadwal',
  'Akun Sosial Media': '/pemasaran/akun-sosial-media',
  Laporan: '/laporan',
  Karyawan: '/karyawan',
  Cabang: '/cabang',
  'Bantuan & Feedback': '/bantuan',
  Kategori: '/data-master/kategori',
  'Role Pengguna': '/data-master/role-pengguna',
  'Metode Pembayaran': '/data-master/metode-pembayaran',
  'Event Promo': '/data-master/event-promo',
  'Event & Promo': '/data-master/event-promo',
}

function isMenuActive(pathname: string, to: string) {
  if (to === '/') return pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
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
    { id: 'dashboard', label: 'Dashboard', to: '/', icon: LayoutGridIcon, children: [] },
    { id: 'help', label: 'Bantuan & Feedback', to: '/bantuan', icon: MessageCircleQuestionIcon, children: [] },
  ],
  groups: [
    {
      id: 'transactions',
      title: 'Transaksi',
      items: [
        { id: 'cashier', label: 'Kasir', to: '/kasir', icon: ShoppingCartIcon, children: [] },
        { id: 'history', label: 'Riwayat Transaksi', to: '/riwayat-transaksi', icon: HistoryIcon, children: [] },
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
            { id: 'ai-analyst', label: 'Analis AI', to: '/luma-ai/analis', icon: MessageSquareTextIcon, children: [] },
          ],
        },
        { id: 'report', label: 'Laporan', to: '/laporan', icon: ChartColumnIncreasingIcon, children: [] },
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
  'Riwayat Transaksi',
  'BISNIS',
  'Produk',
  'Inventory',
  'Data Master',
  'Kategori',
  'Role Pengguna',
  'Metode Pembayaran',
  'Event Promo',
  'Pengeluaran',
  'PEMASARAN',
  'Brief & Aset',
  'Pustaka Aset',
  'Konten',
  'Kategori Konten',
  'Jadwal Tayang',
  'Evaluasi',
  'Iklan',
  'Akun Sosial Media',
  'ANALISIS',
  'Luma AI',
  'AI Connect',
  'Laporan',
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

// Analis AI is not a menu row in the database yet: it is added under "Luma AI" for the Owner only (the server
// refuses anyone else), and left out for other roles even when the default tree has it.
const ANALYST_MENU: MenuNode = { id: 'ai-analyst', label: 'Analis AI', to: '/luma-ai/analis', icon: MessageSquareTextIcon, children: [] }

function withAnalystMenu(tree: typeof defaultMenuTree, isOwner: boolean): typeof defaultMenuTree {
  const fix = (items: MenuNode[]): MenuNode[] =>
    items.map((item) => {
      const children = item.children.filter((child) => child.label !== ANALYST_MENU.label)
      if (item.label === 'Luma AI' && isOwner) children.push(ANALYST_MENU)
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

function MenuLink({ item, isActive }: { item: MenuNode; isActive: boolean }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      className={`flex h-[38px] w-full items-center gap-2.5 rounded-xl px-3 py-2.5 no-underline transition-colors ${isActive ? 'bg-[#edeffb]' : 'hover:bg-[#f7f8fc]'
        }`}
    >
      <Icon size={18} className={isActive ? 'text-[#4e5bd6]' : 'text-[#6a7789]'} />
      <span className={`text-sm ${isActive ? 'font-medium text-[#4e5bd6]' : 'font-normal text-[#6a7789]'}`}>
        {item.label}
      </span>
    </Link>
  )
}

function hasActiveDescendant(item: MenuNode, pathname: string): boolean {
  return item.children.some(
    (child) => isMenuActive(pathname, child.to) || hasActiveDescendant(child, pathname),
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
        className="flex w-full items-center gap-2 rounded-[10px] p-3 hover:bg-[#f7f8fc]"
      >
        <Icon size={18} className="text-[#6a7789]" />
        <span className="flex-1 text-left text-sm font-normal text-[#6a7789]">{item.label}</span>
        <ChevronDownIcon size={18} className={`text-[#6a7789] transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="flex w-full flex-col gap-0.5">
          {item.children.map((child) =>
            child.children.length > 0 ? (
              <div key={child.id} className="pl-3">
                <ExpandableMenuItem item={child} pathname={pathname} />
              </div>
            ) : (
              <SubmenuLink key={child.id} item={child} isActive={isMenuActive(pathname, child.to)} />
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
      className={`flex w-full items-center gap-4 rounded-lg px-5 py-3 no-underline ${isActive ? 'bg-[#edeffb]' : 'hover:bg-[#f7f8fc]'}`}
    >
      <Icon size={16} className={isActive ? 'text-[#4e5bd6]' : 'text-[#6a7789]'} />
      <span className={`flex-1 text-xs ${isActive ? 'font-medium text-[#4e5bd6]' : 'font-normal text-[#6a7789]'}`}>
        {item.label}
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

  const companyId = useAuthStore((state) => state.user?.company_id ?? undefined)
  const { data: companyData } = useCompanyDetail(companyId)
  const companyName = companyData?.data.company_name ?? 'Kopi Kita'
  const companyLabel = companyData?.data.company_cabang ? 'Utama' : 'Cabang'

  const { data } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: 'MENU_APP_LUMA' },
      { key: 'active', operator: 'equal', value: true },
    ],
    limit: 100,
  })

  const isOwner = useAuthStore((state) => state.user?.role === 'Owner')
  const menuTree = withAnalystMenu(data?.data?.length ? buildMenuTree(data.data) : defaultMenuTree, isOwner)
  const { standaloneItems, groups } = menuTree
  const topItems = standaloneItems.filter((item) => item.label !== 'Bantuan & Feedback')
  const bottomItems = standaloneItems.filter((item) => item.label === 'Bantuan & Feedback')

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

          <button
            type="button"
            className="mt-2 flex w-full items-center justify-between rounded-xl bg-[#f7f8fc] px-3 py-2.5"
          >
            <span className="flex flex-col items-start gap-1">
              <span className="text-[11px] font-medium text-[#8f99a7]">Bisnis</span>
              <span className="text-[13px] font-semibold text-[#20242d]">{companyName}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[11px] font-medium text-[#8f99a7]">{companyLabel}</span>
              <ChevronUpIcon size={18} className="rotate-180 text-[#8f99a7]" />
            </span>
          </button>

          <div className="mt-4 h-px w-full bg-[#f0f1f5]" />
        </div>

        <nav className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-4 pb-4">
          {topItems.map((item) => (
            <div key={item.id} className="w-full pt-4">
              {item.children.length > 0 ? (
                <ExpandableMenuItem item={item} pathname={location.pathname} />
              ) : (
                <MenuLink item={item} isActive={isMenuActive(location.pathname, item.to)} />
              )}
            </div>
          ))}

          {groups.map((group) => (
            <div key={group.id} className="w-full pt-4">
              <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[1.05px] text-[#b0b7c3]">
                {group.title}
              </p>
              <div className="flex w-full flex-col gap-1">
                {group.items.map((item) =>
                  item.children.length > 0 ? (
                    <ExpandableMenuItem key={item.id} item={item} pathname={location.pathname} />
                  ) : (
                    <MenuLink key={item.id} item={item} isActive={isMenuActive(location.pathname, item.to)} />
                  ),
                )}
              </div>
            </div>
          ))}

          <div className="mt-4 h-px w-full bg-[#f0f1f5]" />

          {bottomItems.map((item) => (
            <div key={item.id} className="w-full pt-4">
              <MenuLink item={item} isActive={isMenuActive(location.pathname, item.to)} />
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}
