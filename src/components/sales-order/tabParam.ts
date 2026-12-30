import type { SalesOrderTab } from './SalesOrderTabs'

/** In the address, so that the Dashboard can open the tab where the work is done */
export const SALES_ORDER_TAB_PARAM = 'tahap'

const TABS: SalesOrderTab[] = ['waiting', 'confirmed', 'paid', 'deliveries', 'history']

export const tabFromParam = (value: string | null): SalesOrderTab => TABS.find((tab) => tab === value) ?? 'waiting'
