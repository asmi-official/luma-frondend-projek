import { LogOut } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useProfile } from '../../api/auth'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import AppConsultationCard from '../../components/profil/api/AppConsultationCard'
import ApiIntegrationSection from '../../components/profil/api/ApiIntegrationSection'
import ProfileForm from '../../components/profil/ProfileForm'
import { useAccess } from '../../hooks/useAccess'
import { useLogout } from '../../hooks/useLogout'

export default function Profile() {
  const { data } = useProfile()
  const profile = data?.data
  const { isOwner } = useAccess()
  const logout = useLogout()
  const [isSaved, setIsSaved] = useState(false)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const closeToast = useCallback(() => setIsSaved(false), [])

  return (
    <DashboardLayout pageTitle="Profil">
      {isSaved && (
        <SuccessToast message="Profil tersimpan" description="Data diri Anda sudah diperbarui." onClose={closeToast} />
      )}

      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-6 sm:px-7 sm:pt-6">
        <PageHeader title="Profil" description="Data diri dan akun yang Anda pakai untuk masuk ke Luma." />

        {profile && (
          <ProfileForm
            profile={profile}
            onSaved={() => setIsSaved(true)}
            onLogout={() => setIsLogoutOpen(true)}
            main={isOwner && <ApiIntegrationSection />}
            aside={isOwner && <AppConsultationCard />}
          />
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
