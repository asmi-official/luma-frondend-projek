export type CabangFormValues = {
  name: string;
  alamat: string;
  telepon: string;
  /** "HH:mm" */
  jamBuka: string;
  /** "HH:mm" */
  jamTutup: string;
  /** Percent as typed, e.g. "11" or "2,5"; empty = no tax */
  pajak: string;
  /** Id of the chosen business type (flex params) */
  businessType: string;
  /** Account that Sales Order customers can transfer to; all three empty = no bank transfer */
  bankName: string;
  bankAccountNo: string;
  bankAccountName: string;
  /** Branch manager account (branches only; the head office is managed by the owner) */
  managerAccess: boolean;
  username: string;
  namaPengguna: string;
  email: string;
  managerPhone: string;
  /** Role name (value_param of a ROLE_OWNER flex param); the API stores the manager's role as text */
  managerRole: string;
  password: string;
};

/** Maps backend validation fields to form fields, so server errors show under the right input */
export const CABANG_SERVER_FIELD_MAP: Record<string, keyof CabangFormValues> = {
  company_name: "name",
  address: "alamat",
  phone: "telepon",
  open_time: "jamBuka",
  close_time: "jamTutup",
  tax_rate: "pajak",
  business_type_id: "businessType",
  bank_name: "bankName",
  bank_account_no: "bankAccountNo",
  bank_account_name: "bankAccountName",
  "manager.username": "username",
  "manager.full_name": "namaPengguna",
  "manager.email": "email",
  "manager.phone": "managerPhone",
  "manager.role": "managerRole",
  "manager.password": "password",
};

export const EMPTY_CABANG_FORM_VALUES: CabangFormValues = {
  name: "",
  alamat: "",
  telepon: "",
  jamBuka: "",
  jamTutup: "",
  pajak: "",
  businessType: "",
  bankName: "",
  bankAccountNo: "",
  bankAccountName: "",
  managerAccess: false,
  username: "",
  namaPengguna: "",
  email: "",
  managerPhone: "",
  managerRole: "",
  password: "",
};

/** "2,5" -> 2.5; empty -> 0; NaN when it is not a percentage the API takes */
export function parseTaxRate(text: string) {
  const value = text.trim().replace(",", ".");
  if (!/^(\d{1,3}(\.\d{1,2})?)?$/.test(value) || Number(value) > 100) return NaN;
  return Number(value);
}

/** "11.00" -> "11", "2.50" -> "2,5", "0.00" -> "" */
export const formatTaxRateInput = (rate: string) => (Number(rate) ? String(Number(rate)).replace(".", ",") : "");

export const TAX_RATE_ERROR = "Pajak harus angka 0 sampai 100, paling banyak 2 angka di belakang koma";
