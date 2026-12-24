import { useVaBanks } from '../../../api/vaBank'

/** Logos of the banks a customer can pay a virtual account with */
export default function VaBankLogos() {
  const banks = useVaBanks()
  if (banks.length === 0) return null

  return (
    <ul aria-label="Bank Virtual Account" className="flex w-full flex-wrap gap-2 pt-2 pl-14">
      {banks.map(
        (bank) =>
          bank.photo_url && (
            <li key={bank.id}>
              <img
                src={bank.photo_url}
                alt={bank.description ?? bank.value_param}
                title={bank.description ?? bank.value_param}
                loading="lazy"
                className="h-8 w-16 rounded-md border border-[#ebedf1] bg-white object-contain"
              />
            </li>
          ),
      )}
    </ul>
  )
}
