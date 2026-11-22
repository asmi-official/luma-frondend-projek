export type CabangFormValues = {
  name: string;
  alamat: string;
  telepon: string;
  /** "HH:mm" */
  jamBuka: string;
  /** "HH:mm" */
  jamTutup: string;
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
  managerAccess: false,
  username: "",
  namaPengguna: "",
  email: "",
  managerPhone: "",
  managerRole: "",
  password: "",
};
