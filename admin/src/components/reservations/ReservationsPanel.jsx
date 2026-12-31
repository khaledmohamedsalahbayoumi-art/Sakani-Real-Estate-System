import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { PERMISSIONS } from "../../constants/permissions";
import { stageOf } from "../../constants/leadStages";
import { useAssignees } from "../../hooks/useAssignees";
import { useCan, useCurrentUser } from "../../hooks/useCurrentUser";
import { reservationLeads } from "../../services/leadService";
import { deleteReservation, getReservations } from "../../services/reservationService";
import { formatDateTime } from "../../utils/dates";
import { exportExcel } from "../../utils/exportExcel";
import { EMPTY_LEAD_FILTERS, matchesLeadFilters } from "../../utils/leads";
import { errorToast } from "../../utils/toast";
import { t } from "../../i18n";
import ExportButton from "../ExportButton";
import ReservationDetails from "./ReservationDetails";
import ReservationTable from "./ReservationTable";
import ReservationToolbar from "./ReservationToolbar";

const EXPORT_COLUMNS = [
  { title: t("كود العقار"), value: (r) => r.property?.code },
  { title: t("العقار"), value: (r) => r.property?.title, width: 34 },
  { title: t("العميل"), value: (r) => r.name },
  { title: t("الهاتف"), value: (r) => r.phone },
  { title: t("الملاحظات"), value: (r) => r.message, width: 40 },
  { title: t("الحالة"), value: (r) => stageOf(r.status).label },
  { title: t("المسؤول"), value: (r) => r.assignee?.username },
  { title: t("ميعاد المعاينة"), value: (r) => formatDateTime(r.viewing_at), width: 26 },
  { title: t("ميعاد المتابعة الجاية"), value: (r) => r.follow_up_at },
  { title: t("تاريخ الطلب"), value: (r) => formatDateTime(r.created_at), width: 26 },
];

const includes = (text, term) => (text || "").toLowerCase().includes(term.toLowerCase());

/** Booking requests: filters, table and details. */
function ReservationsPanel() {
  const can = useCan();
  const user = useCurrentUser();
  const assignees = useAssignees(reservationLeads);
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_LEAD_FILTERS);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getReservations()
      .then(setReservations)
      .catch((error) => {
        console.error(error);
        errorToast(t("تعذر تحميل الطلبات"));
      });
  }, []);

  const visible = reservations.filter(
    ({ property, ...reservation }) =>
      [reservation.name, reservation.phone, property?.title, property?.code].some((text) => includes(text, search)) &&
      matchesLeadFilters(reservation, filters, user?.id)
  );
  const selected = reservations.find(({ id }) => id === selectedId);

  const handleChange = (changed) =>
    setReservations((prev) => prev.map((item) => (item.id === changed.id ? changed : item)));

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: t("حذف طلب الحجز؟"),
      text: t("لن تستطيع استرجاع طلب الحجز بعد الحذف."),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("نعم، احذف"),
      cancelButtonText: t("إلغاء"),
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#9ca3af",
    });
    if (!result.isConfirmed) return;

    try {
      await deleteReservation(id);
      setReservations((prev) => prev.filter((item) => item.id !== id));
      Swal.fire({
        icon: "success",
        title: t("تم الحذف"),
        text: t("تم حذف طلب الحجز بنجاح."),
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({ icon: "error", title: t("حدث خطأ"), text: t("تعذر حذف طلب الحجز.") });
    }
  };

  return (
    <>
      <ReservationToolbar
        search={search}
        setSearch={setSearch}
        filters={filters}
        setFilters={setFilters}
        assignees={assignees}
      />

      <div className="flex justify-end mb-4">
        <ExportButton onClick={() => exportExcel("reservations", EXPORT_COLUMNS, visible)} />
      </div>

      <ReservationTable
        reservations={visible}
        onView={(reservation) => setSelectedId(reservation.id)}
        onDelete={can(PERMISSIONS.reservationsDelete) && handleDelete}
      />

      {selected && (
        <ReservationDetails
          key={selected.id}
          reservation={selected}
          assignees={assignees}
          onChange={handleChange}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}

export default ReservationsPanel;
