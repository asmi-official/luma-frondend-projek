import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'

export default function MarketingContent() {
  return (
    <DashboardLayout pageTitle="Konten">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <PageHeader
          title="Konten"
          description="Konten promosi buatan AI untuk Instagram, Facebook, dan TikTok. Setujui, edit, atau tolak sebelum tayang."
        />

        <MarketingEmptyCard
          icon="images"
          title="Belum ada konten"
          description="Isi Brief & Aset dulu, lalu AI akan membuat konten untuk kamu setujui."
        />
      </div>
    </DashboardLayout>
  )
}
