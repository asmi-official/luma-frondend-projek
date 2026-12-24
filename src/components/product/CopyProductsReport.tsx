import { useEffect, useRef } from 'react'
import { useAccess } from '../../hooks/useAccess'
import { findIncompleteCopies, summarizeCopy, type CopyProductsResult } from '../../lib/copyToBranch'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import TextLink from '../global/TextLink'

/** After a copy that left products out: what was copied, and per branch which categories are missing */
export default function CopyProductsReport({ results }: { results: CopyProductsResult[] }) {
  const { menus } = useAccess()
  const ref = useRef<HTMLDivElement>(null)

  // The submit button is far below on a phone, so the report would appear out of sight
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest' })
  }, [results])

  return (
    <div ref={ref} role="status" className="flex w-full flex-col items-start gap-3 rounded-lg border border-[#ffe7bd] bg-[#fff6e6] px-4 py-3">
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-semibold break-words text-[#20242d]">{summarizeCopy(results, 'produk')}</p>
        <p className="text-xs leading-[1.6] text-[#6a7789]">Produk dilewati karena kategorinya belum ada di cabang tujuan:</p>
      </div>

      {findIncompleteCopies(results)?.map(({ company_id, company_name, without_category, missing_categories }) => (
        <div key={company_id} className="flex w-full flex-col gap-1 text-xs leading-[1.6] text-[#4a5361]">
          <p className="font-semibold break-words text-[#20242d]">
            {company_name}: {without_category} dilewati
          </p>
          <ul className="flex flex-col gap-0.5">
            {missing_categories.map(({ name, products }) => (
              <li key={name} className="flex justify-between gap-3">
                <span className="min-w-0 break-words">Kategori {name}</span>
                <span className="shrink-0">{products} produk</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="text-xs leading-[1.6] text-[#6a7789]">
        Salin kategorinya dulu, lalu salin lagi produknya. Laporan ini juga ada di notifikasi.
      </p>
      {canOpenMenu(menus, 'Kategori') && <TextLink to={routeByLabel.Kategori}>Buka Kategori</TextLink>}
    </div>
  )
}
