import { Link } from 'react-router-dom'

/** Eceran (retail menu of a branch) or Partai (bulk shop); each has its own address, so its own order flow */
export default function SellModeTabs({ active, retailPath, bulkPath }: { active: 'eceran' | 'partai'; retailPath: string; bulkPath: string }) {
  const tabs = [
    { id: 'eceran', label: 'Eceran', to: retailPath },
    { id: 'partai', label: 'Partai', to: bulkPath },
  ]
  return (
    <nav aria-label="Cara beli" className="flex rounded-xl bg-[#e9ebfa] p-1">
      {tabs.map(({ id, label, to }) => (
        <Link
          key={id}
          to={to}
          aria-current={id === active ? 'page' : undefined}
          className={`flex h-10 flex-1 items-center justify-center rounded-lg px-6 text-sm font-semibold ${id === active ? 'bg-white text-[#4350c4] shadow-sm' : 'text-[#5d6979]'}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
