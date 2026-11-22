import { useFlexParams } from "../../api/flexParams";
import { useAuthStore } from "../../store/authStore";

/** Master role karyawan milik owner, disimpan di flex_params dengan type_param ROLE_OWNER */
export const KARYAWAN_ROLE_TYPE_PARAM = "ROLE_OWNER";

const OWNER_ROLE = "Owner";

/** `search` narrows the roles by name on the server (flex-params `like` filter on value_param) */
export function useKaryawanRoles(search?: string) {
  const user = useAuthStore((state) => state.user);
  // Sama seperti backend: owner memakai id-nya sendiri, user lain memakai header_id (owner-nya)
  const ownerId = user ? (user.role === OWNER_ROLE ? user.id : user.header_id) : null;

  // GET /flex-params tidak membatasi data per owner, jadi owner_id harus ikut difilter;
  // tanpa itu role milik owner lain ikut muncul dan ditolak backend saat disimpan
  const { data, ...rest } = useFlexParams(
    {
      filter: [
        { key: "type_param", operator: "equal", value: KARYAWAN_ROLE_TYPE_PARAM },
        { key: "owner_id", operator: "equal", value: ownerId ?? "" },
        { key: "active", operator: "equal", value: true },
        ...(search?.trim()
          ? [{ key: "value_param" as const, operator: "like" as const, value: search.trim() }]
          : []),
      ],
      sort: "value_param",
      order: "asc",
      limit: 100,
    },
    { enabled: Boolean(ownerId) },
  );

  return { roles: data?.data ?? [], ...rest };
}
