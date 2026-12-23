import { Building2, ChevronRight } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import type { Cabang } from '../../api/cabang'
import { branchLabel, useActiveBranch } from '../../hooks/useActiveBranch'
import DashboardLayout from './DashboardLayout'

type BranchPageProps = {
  pageTitle: string
  /** The page of one branch; it starts over when another branch is picked in the sidebar */
  children: (branch: Cabang) => ReactNode
}

/**
 * Page whose data belongs to one branch (products, categories, promos, cashier). While the sidebar is on
 * "Semua Cabang" it asks which branch to open, so data of different branches is never mixed.
 */
export default function BranchPage({ pageTitle, children }: BranchPageProps) {
  const { branches, activeBranch, setBranchId, status } = useActiveBranch()

  return (
    <DashboardLayout pageTitle={pageTitle}>
      {activeBranch ? (
        <Fragment key={activeBranch.id}>{children(activeBranch)}</Fragment>
      ) : branches.length > 0 ? (
        <div className="flex w-full justify-center px-4 py-6 sm:px-7 sm:py-12">
          <div className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-white p-4 sm:p-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-lg leading-[1.4] font-semibold text-[#20242d]">Pilih Cabang</h1>
              <p className="text-sm leading-[1.4] text-[#6a7789]">
                Setiap cabang punya data {pageTitle} sendiri. Pilih cabang yang mau dibuka.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {branches.map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setBranchId(branch.id)}
                  className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[#e9e9ea] px-3 py-2.5 text-left hover:border-[#4e5bd6] hover:bg-[#f7f8fc]"
                >
                  <Building2 size={18} className="shrink-0 text-[#4e5bd6]" />
                  <span className="min-w-0 flex-1 text-sm font-medium break-words text-[#20242d]">{branchLabel(branch)}</span>
                  <ChevronRight size={16} className="shrink-0 text-[#8f99a7]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="px-4 py-10 text-center text-sm text-[#8f99a7]">
          {status === 'pending'
            ? 'Memuat...'
            : status === 'error'
              ? 'Daftar cabang gagal dimuat. Coba muat ulang halaman ini.'
              : 'Belum ada cabang yang bisa dibuka.'}
        </p>
      )}
    </DashboardLayout>
  )
}
