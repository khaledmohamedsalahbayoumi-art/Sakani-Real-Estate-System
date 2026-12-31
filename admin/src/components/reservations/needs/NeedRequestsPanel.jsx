import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { PERMISSIONS } from "../../../constants/permissions";
import { stageOf } from "../../../constants/leadStages";
import { useAssignees } from "../../../hooks/useAssignees";
import { useCan, useCurrentUser } from "../../../hooks/useCurrentUser";
import { needRequestLeads } from "../../../services/leadService";
import { deleteNeedRequest, getNeedRequests } from "../../../services/needRequestService";
import { formatDateTime } from "../../../utils/dates";
import { exportExcel } from "../../../utils/exportExcel";
import { EMPTY_LEAD_FILTERS, matchesLeadFilters } from "../../../utils/leads";
import { errorToast } from "../../../utils/toast";
import { t } from "../../../i18n";
import ExportButton from "../../ExportButton";
import NeedRequestDetails from "./NeedRequestDetails";
import NeedRequestTable from "./NeedRequestTable";
import NeedRequestToolbar from "./NeedRequestToolbar";

const EXPORT_COLUMNS = [
  { title: t("العميل"), value: (r) => r.name },
  { title: t("الهاتف"), value: (r) => r.phone },
  { title: t("نوع الطلب"), value: (r) => (r.listing_type === "rent" ? t("إيجار") : t("شراء")) },
  { title: t("نوع العقار"), value: (r) => r.property_type },
  { title: t("المنطقة"), value: (r) => r.location },
  { title: t("الميزانية"), value: (r) => Number(r.budget) },
  { title: t("المساحة"), value: (r) => r.area },
  { title: t("الغرف"), value: (r) => r.rooms },
  { title: t("ملاحظات"), value: (r) => r.notes, width: 40 },
  { title: t("الحالة"), value: (r) => stageOf(r.status).label },
  { title: t("المسؤول"), value: (r) => r.assignee?.username },
  { title: t("ميعاد المتابعة الجاية"), value: (r) => r.follow_up_at },
  { title: t("تاريخ الطلب"), value: (r) => formatDateTime(r.created_at), width: 26 },
];

const includes = (text, term) => (text || "").toLowerCase().includes(term.toLowerCase());

/** "What do you need?" requests: filters, table and details. */
function NeedRequestsPanel() {
  const can = useCan();
  const user = useCurrentUser();
  const assignees = useAssignees(needRequestLeads);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [requestType, setRequestType] = useState("");
  const [filters, setFilters] = useState(EMPTY_LEAD_FILTERS);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getNeedRequests()
      .then((data) => setRequests(data || []))
      .catch((error) => {
        console.error(error);
        errorToast(t("تعذر تحميل الطلبات"));
      })
      .finally(() => setLoading(false));
  }, []);

  const visible = requests.filter(
    (request) =>
      [request.name, request.phone, request.location].some((text) => includes(text, search)) &&
      (!requestType || request.listing_type === requestType) &&
      matchesLeadFilters(request, filters, user?.id)
  );
  const selected = requests.find(({ id }) => id === selectedId);

  const handleChange = (changed) =>
    setRequests((prev) => prev.map((item) => (item.id === changed.id ? changed : item)));

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: t("هل أنت متأكد؟"),
      text: t("لن تتمكن من استرجاع هذا الطلب!"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("نعم، احذف"),
      cancelButtonText: t("إلغاء"),
    });
    if (!result.isConfirmed) return;

    try {
      await deleteNeedRequest(id);
      setRequests((prev) => prev.filter((item) => item.id !== id));
      Swal.fire(t("تم الحذف!"), t("تم حذف الطلب بنجاح."), "success");
    } catch (error) {
      console.error(error);
      Swal.fire(t("خطأ"), t("تعذر حذف الطلب."), "error");
    }
  };

  return (
    <>
      <NeedRequestToolbar
        search={search}
        setSearch={setSearch}
        requestType={requestType}
        setRequestType={setRequestType}
        filters={filters}
        setFilters={setFilters}
        assignees={assignees}
      />

      <div className="flex justify-end mb-4">
        <ExportButton onClick={() => exportExcel("need-requests", EXPORT_COLUMNS, visible)} />
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-zinc-500">{t("جاري تحميل الطلبات...")}</div>
      ) : (
        <NeedRequestTable
          requests={visible}
          onView={(request) => setSelectedId(request.id)}
          onDelete={can(PERMISSIONS.needsDelete) && handleDelete}
        />
      )}

      {selected && (
        <NeedRequestDetails
          key={selected.id}
          request={selected}
          assignees={assignees}
          onChange={handleChange}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}

export default NeedRequestsPanel;
