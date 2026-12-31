import { Eye, Trash2 } from "lucide-react";
import { COFFEE } from "../../../constants/constants";
import { locale, t } from "../../../i18n";
import LeadOwnerCell from "../../leads/LeadOwnerCell";
import StageBadge from "../../leads/StageBadge";

function NeedRequestRow({
  request,
  onView,
  onDelete,
}) {
  const requestTypeMap = {
    rent: t("إيجار"),
    buy: t("شراء"),
    sell: t("بيع"),
  };

  // ⚠️ نفس ملاحظة المودال: لو الاسم بيطلع فاضي في الجدول برضو،
  // المشكلة إن request.customerName مش نفس اسم الحقل في الداتا الحقيقية.
  const customerName =
    request.customerName ||
    request.name ||
    request.clientName ||
    request.fullName ||
    t("غير محدد");

  // ⚠️ لو التاريخ فاضي: request.createdAt مش نفس اسم الحقل الحقيقي.
  // جرّب created_at / requestDate / date. لو لسه فاضي ابعتلي شكل الـ object.
  const rawDate =
    request.createdAt ||
    request.created_at ||
    request.requestDate ||
    request.date;

  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : t("غير محدد");

  return (
    <tr className="border-t border-zinc-100 hover:bg-zinc-50 transition">
      <td data-label={t("العميل")} className="px-4 py-4 font-semibold">{customerName}</td>

      <td data-label={t("الهاتف")} className="px-4 py-4">{request.phone}</td>

      <td data-label={t("نوع الطلب")} className="px-4 py-4">
        {requestTypeMap[request.listing_type]}
      </td>

      <td data-label={t("المنطقة")} className="px-4 py-4">{request.location}</td>

      <td data-label={t("الميزانية")} className="px-4 py-4">{request.budget}</td>

      <td data-label={t("الحالة")} className="px-4 py-4">
        <StageBadge status={request.status} />
      </td>

      <td data-label={t("المسؤول")} className="px-4 py-4">
        <LeadOwnerCell lead={request} />
      </td>

      <td data-label={t("تاريخ الطلب")} className="px-4 py-4">{formattedDate}</td>

      <td data-label={t("الإجراءات")} className="px-4 py-4">
        <div className="flex justify-center gap-2">
          <button
            onClick={() => onView(request)}
            aria-label={t("عرض")}
            title={t("عرض")}
            className="w-10 h-10 rounded-lg hover:bg-zinc-100 flex items-center justify-center transition"
          >
            <Eye size={18} color={COFFEE.dark} />
          </button>

          {onDelete && <button
            onClick={() => onDelete(request.id)}
            aria-label={t("حذف")}
            title={t("حذف")}
            className="w-10 h-10 rounded-lg hover:bg-red-50 flex items-center justify-center transition"
          >
            <Trash2 size={18} color="#DC2626" />
          </button>}
        </div>
      </td>
    </tr>
  );
}

export default NeedRequestRow;