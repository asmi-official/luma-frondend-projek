/** Nilai form tambah dan ubah karyawan, sesuai payload API /karyawan. */
export type KaryawanFormValues = {
  namaLengkap: string;
  email: string;
  nomorHp: string;
  idKaryawan: string;
  cabangId: string;
  /** Cabang lain yang boleh dikelola */
  cabangIds: string[];
  /** id role di flex_params (ROLE_OWNER) */
  flexParamsRoleId: string;
  loginAccess: boolean;
  username?: string;
  password?: string;
};
