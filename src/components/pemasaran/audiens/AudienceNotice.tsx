import { Link } from 'react-router-dom'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import type { AudienceAccount, AudienceStatus } from '../../../pages/pemasaran/types'
import { formatCount, isFacebook, MIN_FOLLOWERS, platformName } from './audienceText'

type Notice = { icon: string; title: string; description: string; needsConnect?: boolean }

const NOTICES: Record<Exclude<AudienceStatus, 'ready'>, (account: AudienceAccount) => Notice> = {
  too_small: (account) => ({
    icon: 'users-round',
    title: `${formatCount(account.followers ?? 0)} dari ${MIN_FOLLOWERS} pengikut`,
    description: `${platformName(account)} baru membuka data ${isFacebook(account) ? 'daerah' : 'umur, gender, dan daerah'} setelah akun ini punya ${MIN_FOLLOWERS} pengikut. Luma mengeceknya sendiri, jadi datanya muncul otomatis.`,
  }),
  need_permission: (account) => ({
    icon: 'lock',
    title: 'Izin melihat audiens belum diberikan',
    description: `Hubungkan ulang akun ${platformName(account)} ini dan setujui izin melihat insight.`,
    needsConnect: true,
  }),
  empty: (account) => ({
    icon: 'hourglass',
    title: 'Data audiens belum tersedia',
    description: `${platformName(account)} belum memberi datanya. Data bisa terlambat sampai 48 jam, dan Luma mengeceknya lagi otomatis.`,
  }),
  pending: () => ({
    icon: 'hourglass',
    title: 'Data belum diambil',
    description: 'Luma mengambilnya otomatis dalam 30 menit, atau klik Perbarui untuk mengambilnya sekarang.',
  }),
  disconnected: () => ({
    icon: 'unplug',
    title: 'Akun belum terhubung langsung',
    description: 'Data audiens hanya bisa dibaca dari akun yang terhubung dengan cara tayang Otomatis dan sedang aktif.',
    needsConnect: true,
  }),
  unsupported: (account) => ({
    icon: 'info',
    title: `${platformName(account)} belum didukung`,
    description: 'Saat ini Luma membaca audiens dari Instagram dan Facebook.',
  }),
}

/** Why the age, gender and region cards are missing, and what to do about it */
export default function AudienceNotice({ account, showName }: { account: AudienceAccount; showName: boolean }) {
  if (account.status === 'ready') return null
  const notice = NOTICES[account.status](account)
  const progress = account.status === 'too_small' ? Math.min(100, ((account.followers ?? 0) / MIN_FOLLOWERS) * 100) : null

  return (
    <div className="flex w-full items-start gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edeffb]">
        <DynamicLucideIcon name={notice.icon} size={20} className="text-[#4e5bd6]" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {showName && (
          <p className="truncate text-xs text-[#8f99a7]">
            {account.account_name} · {platformName(account)}
          </p>
        )}
        <p className="text-sm font-semibold text-[#20242d]">{notice.title}</p>
        {progress !== null && (
          <span className="my-1 h-2 w-full overflow-hidden rounded-full bg-[#edeffb]" aria-hidden="true">
            <span className="block h-full rounded-full bg-[#4e5bd6]" style={{ width: `${progress}%` }} />
          </span>
        )}
        <p className="text-xs leading-[1.6] text-[#6a7789]">{notice.description}</p>
        {notice.needsConnect && (
          <Link to="/pemasaran/akun-sosial-media" className="mt-1 w-fit text-xs font-semibold text-[#4e5bd6] hover:underline">
            Buka Akun Sosial Media
          </Link>
        )}
      </div>
    </div>
  )
}
