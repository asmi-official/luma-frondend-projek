import { usePaymentProviders, type PaymentProviderType } from '../../../api/paymentProvider'

const LIST_LABELS: Record<PaymentProviderType, string> = { VA_BANK: 'Bank Virtual Account', EWALLET: 'Pilihan E-Wallet' }

/** Logos of the banks or e-wallets a customer can pay with */
export default function PaymentProviderLogos({ type }: { type: PaymentProviderType }) {
  const providers = usePaymentProviders(type)
  if (providers.length === 0) return null

  return (
    <ul aria-label={LIST_LABELS[type]} className="flex w-full flex-wrap gap-2 pt-2 pl-14">
      {providers.map(
        (provider) =>
          provider.photo_url && (
            <li key={provider.id}>
              <img
                src={provider.photo_url}
                alt={provider.description ?? provider.value_param}
                title={provider.description ?? provider.value_param}
                loading="lazy"
                className="h-8 w-16 rounded-md border border-[#ebedf1] bg-white object-contain"
              />
            </li>
          ),
      )}
    </ul>
  )
}
