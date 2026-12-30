import type { TradePromo } from '../../api/tradePromo'
import StatusPill from '../global/StatusPill'
import { promoPills } from './promoText'

export const PromoPills = ({ promo }: { promo: TradePromo }) => promoPills(promo).map(({ label, tone }) => <StatusPill key={label} tone={tone}>{label}</StatusPill>)
