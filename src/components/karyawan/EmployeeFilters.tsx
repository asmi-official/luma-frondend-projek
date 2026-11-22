import FilterDropdown from "../global/FilterDropdown";
import ListToolbar, { ToolbarSearch } from "../global/ListToolbar";
import { useKaryawanRoles } from "./useKaryawanRoles";

type EmployeeFiltersProps = {
  search: string;
  onSearchChange: (val: string) => void;
  role: string | null;
  onRoleChange: (val: string | null) => void;
  status: string | null;
  onStatusChange: (val: string | null) => void;
};

export function EmployeeFilters({
  search,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
}: EmployeeFiltersProps) {
  const { roles } = useKaryawanRoles();
  // Backend memfilter karyawan berdasarkan nama role, jadi value-nya value_param
  const roleOptions = roles.map((item) => ({ value: item.value_param, label: item.value_param }));

  return (
    <ListToolbar
      search={
        <ToolbarSearch
          value={search}
          onChange={onSearchChange}
          placeholder="Cari nama, email, atau ID karyawan..."
        />
      }
    >
      <FilterDropdown
        allLabel="Semua Role"
        icon="user-cog"
        searchPlaceholder="Cari role..."
        options={roleOptions}
        value={role}
        onChange={onRoleChange}
      />
      <FilterDropdown
        allLabel="Semua Status"
        icon="circle-dot"
        options={[
          { value: "active", label: "Aktif" },
          { value: "inactive", label: "Nonaktif" },
        ]}
        value={status}
        onChange={onStatusChange}
      />
    </ListToolbar>
  );
}
