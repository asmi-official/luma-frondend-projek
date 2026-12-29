import type { CustomFormSection } from "../global/CustomForm";
import type { CabangFormValues } from "../../pages/cabang/types";

type AccountField = "bankName" | "bankAccountNo" | "bankAccountName";

const ACCOUNT_FIELDS: AccountField[] = ["bankName", "bankAccountNo", "bankAccountName"];
const ACCOUNT_NO_ERROR = "Nomor rekening harus 5 sampai 30 digit angka";

/** All three or none: customers cannot transfer to half an account */
const requiredTogether = (label: string) => (value: unknown, values: CabangFormValues) =>
  Boolean(String(value ?? "").trim()) || ACCOUNT_FIELDS.every((field) => !values[field]?.trim()) || `${label} wajib diisi`;

/** The branch's bank account for Sales Orders; only for a branch that takes bulk orders */
export const bankAccountSection = (suppliesBulk: (businessTypeId: string) => boolean): CustomFormSection<CabangFormValues> => ({
  id: "bank-account",
  title: "Rekening Pembayaran",
  description: "Untuk customer Sales Order yang membayar dengan transfer. Kosongkan kalau hanya lewat Midtrans.",
  columns: 2,
  divider: true,
  visible: (values) => suppliesBulk(values.businessType),
  fields: [
    {
      id: "bank-name",
      kind: "text",
      name: "bankName",
      label: "Nama Bank",
      placeholder: "Contoh: BCA",
      uppercase: true,
      rules: { validate: requiredTogether("Nama bank") },
    },
    {
      id: "bank-account-no",
      kind: "text",
      name: "bankAccountNo",
      label: "Nomor Rekening",
      placeholder: "Contoh: 1234567890",
      rules: {
        validate: {
          together: requiredTogether("Nomor rekening"),
          digits: (value) => !String(value ?? "").trim() || /^\d{5,30}$/.test(String(value).replace(/[\s.-]/g, "")) || ACCOUNT_NO_ERROR,
        },
      },
    },
    {
      id: "bank-account-name",
      kind: "text",
      name: "bankAccountName",
      label: "Atas Nama",
      placeholder: "Sesuai nama di rekening",
      rules: { validate: requiredTogether("Nama pemilik rekening") },
    },
  ],
});

/** Nothing when the section is hidden, so switching the business type does not wipe a stored account */
export const toBankAccountPayload = ({ bankName, bankAccountNo, bankAccountName }: CabangFormValues) =>
  bankName === undefined
    ? {}
    : { bank_name: bankName.trim(), bank_account_no: bankAccountNo.replace(/[\s.-]/g, ""), bank_account_name: bankAccountName.trim() };
