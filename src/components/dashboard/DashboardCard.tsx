import type { ReactNode } from 'react'

type DashboardCardProps = {
  title: string
  /** Grey text right after the title, e.g. "(7 Hari)" */
  titleSuffix?: string
  subtitle?: string
  /** Shown on the right of the title row, e.g. a legend or a "Lihat Semua" link */
  action?: ReactNode
  children: ReactNode
  className?: string
}

/** White rounded card with a title row, the container of every dashboard widget */
export function DashboardCard({ title, titleSuffix, subtitle, action, children, className = '' }: DashboardCardProps) {
  return (
    <section className={`flex min-w-0 flex-col rounded-2xl bg-white p-4 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <h2 className="flex flex-wrap items-baseline gap-1 text-base leading-6 font-semibold text-[#20242d]">
            {title}
            {titleSuffix && <span className="text-sm font-normal text-[#797c81]">{titleSuffix}</span>}
          </h2>
          {subtitle && <p className="pt-0.5 text-xs leading-[18px] text-[#8f99a7]">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  )
}
