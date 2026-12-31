import { useEffect, useState } from "react";
import { Eye, HousePlus, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { COFFEE } from "../constants/constants";
import { PERMISSIONS } from "../constants/permissions";
import { useCan } from "../hooks/useCurrentUser";
import {
  approveSubmission,
  deleteSubmission,
  getSubmissions,
  rejectSubmission,
} from "../services/submissionService";
import SubmissionDetails from "../components/submissions/SubmissionDetails";
import { confirmDelete } from "../utils/confirm";
import { fmtPrice } from "../utils/helpers";
import { errorToast, successToast } from "../utils/toast";
import { locale, t } from "../i18n";

const STATUSES = {
  pending: { label: t("مستني مراجعة"), className: "bg-yellow-100 text-yellow-800" },
  approved: { label: t("اتنشر"), className: "bg-green-100 text-green-800" },
  rejected: { label: t("مرفوض"), className: "bg-red-100 text-red-800" },
};

const HEADINGS = [t("صاحب العقار"), t("الهاتف"), t("العقار"), t("السعر"), t("الصور"), t("الحالة"), t("التاريخ"), t("الإجراءات")];

const messageOf = (error, fallback) => {
  console.error(error);
  return error.response?.data?.message || fallback;
};

function PropertySubmissions() {
  const canDelete = useCan()(PERMISSIONS.submissionsDelete);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getSubmissions()
      .then(setSubmissions)
      .catch((error) => errorToast(messageOf(error, t("تعذر تحميل العروض"))))
      .finally(() => setLoading(false));
  }, []);

  const visible = submissions.filter((item) => !status || item.status === status);
  const selected = submissions.find(({ id }) => id === selectedId);
  const patch = (id, changes) =>
    setSubmissions((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const handleApprove = async (data) => {
    try {
      const property = await approveSubmission(selectedId, data);
      patch(selectedId, { status: "approved", property_id: property.id });
      setSelectedId(null);
      successToast(t("العقار اتنشر بكود {code}", { code: property.code }));
    } catch (error) {
      errorToast(messageOf(error, t("تعذر نشر العقار")));
    }
  };

  const handleReject = async () => {
    const { isConfirmed } = await Swal.fire({
      title: t("ترفض العرض ده؟"),
      text: t("صور العرض هتتمسح ومش هترجع."),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("رفض العرض"),
      cancelButtonText: t("إلغاء"),
      confirmButtonColor: "#DC2626",
    });
    if (!isConfirmed) return;

    try {
      await rejectSubmission(selectedId);
      patch(selectedId, { status: "rejected", images_count: 0 });
      setSelectedId(null);
    } catch (error) {
      errorToast(messageOf(error, t("تعذر حفظ التعديل")));
    }
  };

  const handleDelete = async ({ id, name }) => {
    if (!(await confirmDelete(name))) return;
    try {
      await deleteSubmission(id);
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      successToast(t("تم الحذف"));
    } catch (error) {
      errorToast(messageOf(error, t("تعذر حذف العرض")));
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-end justify-between gap-5 mb-8">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-extrabold" style={{ color: COFFEE.dark }}>
            <HousePlus size={32} style={{ color: COFFEE.gold }} />
            {t("عقارات معروضة من أصحابها")}
          </h1>
          <p className="text-zinc-500 mt-2">{t("مفيش حاجة هنا بتظهر في الموقع غير لما توافق عليها.")}</p>
        </div>
        <select
          aria-label={t("الحالة")}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-zinc-300 bg-white px-4 py-3 outline-none focus:border-teal-700"
        >
          <option value="">{t("كل الحالات")}</option>
          {Object.entries(STATUSES).map(([value, { label }]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-x-auto">
        <table className="stack-table w-full min-w-[1000px]">
          <thead className="bg-zinc-100">
            <tr>
              {HEADINGS.map((heading) => (
                <th key={heading} className="px-4 py-5 text-start font-bold text-zinc-600">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={HEADINGS.length} className="py-20 text-center text-zinc-500 font-semibold">
                  {loading ? t("جاري التحميل...") : t("مفيش عروض")}
                </td>
              </tr>
            )}
            {visible.map((item) => (
              <tr key={item.id} className="border-t border-zinc-100 hover:bg-zinc-50">
                <td data-label={HEADINGS[0]} className="px-4 py-4 font-bold">{item.name}</td>
                <td data-label={HEADINGS[1]} className="px-4 py-4">{item.phone}</td>
                <td data-label={HEADINGS[2]} className="px-4 py-4">
                  {item.property_type?.name} · {item.listing_type === "rent" ? t("إيجار") : t("بيع")}
                  <span className="block text-sm text-zinc-500">{item.location?.name}</span>
                </td>
                <td data-label={HEADINGS[3]} className="px-4 py-4 whitespace-nowrap">{fmtPrice(item.price)}</td>
                <td data-label={HEADINGS[4]} className="px-4 py-4">{item.images_count}</td>
                <td data-label={HEADINGS[5]} className="px-4 py-4">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-bold whitespace-nowrap ${STATUSES[item.status]?.className}`}>
                    {STATUSES[item.status]?.label}
                  </span>
                </td>
                <td data-label={HEADINGS[6]} className="px-4 py-4">{new Date(item.created_at).toLocaleDateString(locale)}</td>
                <td data-label={HEADINGS[7]} className="px-4 py-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label={t("مراجعة عقار معروض")}
                      onClick={() => setSelectedId(item.id)}
                      className="w-10 h-10 rounded-lg hover:bg-zinc-100 flex items-center justify-center"
                    >
                      <Eye size={18} />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        aria-label={t("حذف")}
                        onClick={() => handleDelete(item)}
                        className="w-10 h-10 rounded-lg hover:bg-red-50 flex items-center justify-center"
                      >
                        <Trash2 size={18} color="#DC2626" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <SubmissionDetails
          key={selected.id}
          submission={selected}
          onApprove={handleApprove}
          onReject={handleReject}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

export default PropertySubmissions;
