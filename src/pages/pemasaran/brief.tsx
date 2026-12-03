import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import MarketingEmptyCard from '../../components/pemasaran/MarketingEmptyCard'

export default function MarketingBrief() {
  return (
    <DashboardLayout pageTitle="Brief & Aset">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <PageHeader
          title="Brief & Aset"
          description="Isi data brand, foto produk, target audiens, dan event sekali saja. AI memakainya untuk setiap konten promosi."
        />

        <MarketingEmptyCard
          icon="file-text"
          title="Belum ada brief"
          description="Brief pertama akan menjadi acuan AI saat membuat caption, gambar, dan video promosi."
        />
      </div>
    </DashboardLayout>
  )
}
