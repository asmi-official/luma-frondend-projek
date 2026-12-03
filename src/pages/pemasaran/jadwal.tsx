import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'

export default function MarketingSchedule() {
  return (
    <DashboardLayout pageTitle="Jadwal Tayang">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <PageHeader
          title="Jadwal Tayang"
          description="Konten yang sudah kamu setujui beserta waktu tayangnya di setiap platform."
        />

        <MarketingEmptyCard
          icon="calendar-clock"
          title="Belum ada jadwal tayang"
          description="Konten yang kamu setujui akan muncul di sini sesuai jadwal tayangnya."
        />
      </div>
    </DashboardLayout>
  )
}
