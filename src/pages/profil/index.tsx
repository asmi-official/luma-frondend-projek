import { LogOut } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useProfile } from '../../api/auth'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import DashboardLayout from '../../components/global/DashboardLayout'
import { FormSection } from '../../components/global/FormSection'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import ProfileForm from '../../components/profil/ProfileForm'
import { useLogout } from '../../hooks/useLogout'

export default function Profile() {
  const { data } = useProfile()
  const profile = data?.data
  const logout = useLogout()
  const [isSaved, setIsSaved] = useState(false)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const closeToast = useCallback(() => setIsSaved(false), [])

  return (
    <DashboardLayout pageTitle="Profil">
      {isSaved && (
        <SuccessToast message="Profil tersimpan" description="Data diri Anda sudah diperbarui." onClose={closeToast} />
      )}

      <div className="flex w-full max-w-[860px] flex-col gap-4 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Profil" description="Data diri dan akun yang Anda pakai untuk masuk ke Luma." />

        {profile && (
          <>
            <ProfileForm profile={profile} onSaved={() => setIsSaved(true)} />

            <FormSection title="Akun" contentClassName="mt-4 flex flex-col gap-4">
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <AccountItem label="Email" value={profile.email} />
                <AccountItem label="Username" value={profile.username} />
                <AccountItem label="Role" value={profile.role} />
              </dl>
              <button
                type="button"
                onClick={() => setIsLogoutOpen(true)}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#d1293d] px-4 text-sm font-semibold text-[#d1293d] hover:bg-[#fef2f2] sm:w-auto sm:self-start"
              >
                <LogOut size={16} />
                Keluar
              </button>
            </FormSection>
          </>
        )}
      </div>

      <CustomConfirmModal
        open={isLogoutOpen}
        title="Keluar dari Luma?"
        description="Anda perlu login lagi untuk membuka Luma di perangkat ini."
        icon={<LogOut size={20} />}
        confirmText="Ya, Keluar"
        onConfirm={logout}
        onCancel={() => setIsLogoutOpen(false)}
      />
    </DashboardLayout>
  )
}

function AccountItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-[#8f99a7]">{label}</dt>
      <dd className="text-sm font-medium break-words text-[#20242d]">{value}</dd>
    </div>
  )
}
