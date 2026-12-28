import { Link } from 'react-router-dom'
import { DATA_DELETION_PATH, PRIVACY_PATH, TERMS_PATH } from '../../lib/publicPaths'

const LINKS = [
  { path: PRIVACY_PATH, label: 'Kebijakan Privasi' },
  { path: TERMS_PATH, label: 'Syarat & Ketentuan' },
  { path: DATA_DELETION_PATH, label: 'Hapus Data' },
]

export default function LegalLinks({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Informasi hukum" className={`flex flex-wrap gap-x-4 gap-y-2 text-[13px] ${className}`}>
      {LINKS.map(({ path, label }) => (
        <Link key={path} to={path} className="text-[#6a7789] no-underline hover:underline">
          {label}
        </Link>
      ))}
    </nav>
  )
}
