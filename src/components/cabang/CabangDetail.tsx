import { ChevronLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useBusinessTypes } from "../../api/businessType";
import { useCabangDetail } from "../../api/cabang";
import { BranchHeader } from "../../components/cabang/BranchDetailComponents";
import DashboardLayout from "../../components/global/DashboardLayout";
import { BranchSummarySection } from "../../components/cabang/detail/BranchSummarySection";
import { BranchUsersSection } from "../../components/cabang/detail/BranchUsersSection";
import { formatOperationalHours } from "./operationalHours";

export default function DetailCabang() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: cabangDetail, isLoading, isError } = useCabangDetail(id);
  const { businessTypes } = useBusinessTypes();
  const branch = cabangDetail?.data;
  const businessType = businessTypes.find((type) => type.id === branch?.business_type_id)?.value_param ?? "-";

  return (
    <DashboardLayout pageTitle="Detail Cabang">
      <div className="flex w-full flex-col gap-6 px-6 pt-5 pb-12 sm:px-8 sm:pt-6">
        <button
          type="button"
          onClick={() => navigate("/cabang")}
          className="flex w-fit items-center gap-1.5 text-xs font-semibold text-[#4e5bd6] hover:underline"
        >
          <ChevronLeft size={16} />
          Kembali ke List Cabang
        </button>

        {isLoading && (
          <div className="rounded-xl border border-[#eef0f4] bg-white px-6 py-12 text-center text-sm text-[#8f99a7]">
            Memuat detail cabang...
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-[#f8d7da] bg-[#fffafa] px-6 py-12 text-center text-sm text-[#d1293d]">
            Detail cabang gagal dimuat. Silakan coba lagi.
          </div>
        )}

        {branch && (
          <>
            <BranchHeader
              name={branch.company_name}
              code={branch.company_code}
              address={branch.address ?? "Alamat belum diatur"}
              phone={branch.phone ?? "-"}
              operationalHours={formatOperationalHours(branch.open_time, branch.close_time)}
              businessType={businessType}
              isHeadOffice={!branch.company_cabang}
            />

            <BranchSummarySection branch={branch} />

            <BranchUsersSection branch={branch} />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
