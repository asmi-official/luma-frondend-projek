import { AtSign, CalendarDays } from 'lucide-react'
import { useState } from 'react'
import type { ProfileResponse } from '../../api/auth'
import StatusPill from '../global/StatusPill'
import ProfilePhotoField from './ProfilePhotoField'

type ProfileHeaderProps = {
  profile: ProfileResponse['data']
  /** The newly picked photo, uploaded on save */
  photo: File | null
  onPhotoChange: (photo: File) => void
}

/** Who is logged in: photo, name, role and how long they have been here */
export default function ProfileHeader({ profile, photo, onPhotoChange }: ProfileHeaderProps) {
  const [photoError, setPhotoError] = useState<string | null>(null)
  const joinedAt = new Date(profile.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  const photoHint = photo ? 'Foto baru dipilih. Tekan Simpan Perubahan untuk memakainya.' : null

  return (
    <section className="overflow-hidden rounded-2xl border border-[#eef0f4] bg-white">
      <div className="h-24 bg-linear-to-r from-[#4e5bd6] via-[#6b76e3] to-[#a9b1f5] sm:h-28" />
      <div className="flex flex-col items-center gap-3 px-5 pb-6 text-center sm:flex-row sm:items-start sm:gap-5 sm:px-8 sm:text-left">
        <div className="-mt-14">
          <ProfilePhotoField
            name={profile.full_name}
            photoUrl={profile.photo_url}
            value={photo}
            onChange={onPhotoChange}
            onError={setPhotoError}
          />
        </div>
        <div className="flex min-w-0 flex-col items-center gap-2 sm:items-start sm:pt-4">
          <div className="flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 sm:justify-start">
            <h2 className="min-w-0 text-xl leading-[1.3] font-semibold wrap-anywhere text-[#20242d] sm:text-2xl">{profile.full_name}</h2>
            <StatusPill tone="purple">{profile.role}</StatusPill>
          </div>
          <div className="flex max-w-full flex-wrap justify-center gap-x-5 gap-y-1.5 text-[13px] text-[#6a7789] sm:justify-start">
            <span className="flex min-w-0 items-center gap-1.5 wrap-anywhere">
              <AtSign size={14} className="shrink-0" /> {profile.username}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} /> Bergabung sejak {joinedAt}
            </span>
          </div>
          {(photoError || photoHint) && (
            <p className={`text-xs leading-[1.4] ${photoError ? 'text-[#c83e50]' : 'text-[#4e5bd6]'}`}>{photoError ?? photoHint}</p>
          )}
        </div>
      </div>
    </section>
  )
}
