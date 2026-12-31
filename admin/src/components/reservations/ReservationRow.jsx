import { Eye, Trash2 } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { SAMPLE_IMG, optimizeImage } from "../../utils/helpers";
import { formatDateTime } from "../../utils/dates";
import { locale, t } from "../../i18n";
import LeadOwnerCell from "../leads/LeadOwnerCell";
import StageBadge from "../leads/StageBadge";

function ReservationRow({
  reservation,
  onView,
  onDelete,
}) {
   const image =
  reservation.property?.images?.length > 0
    ? optimizeImage(reservation.property.images[0].image_url, 80)
    : SAMPLE_IMG(reservation.property?.id);

const propertyName =
  reservation.property?.title || "-";

  return (
    <tr className="border-t border-zinc-100 hover:bg-zinc-50 transition">

      {/* صورة العقار */}
      <td data-label={t("الصورة")} className="px-4 py-4">
        <img
         src={image}
        alt={propertyName}
          className="w-20 h-14 rounded-lg object-cover bg-zinc-100"
        />
      </td>

      {/* اسم العقار */}
      <td data-label={t("العقار")} className="px-4 py-4 font-bold text-zinc-800">
        {propertyName}
        {reservation.property?.code && (
          <span className="block text-xs font-bold text-teal-800" dir="ltr">{reservation.property.code}</span>
        )}
      </td>

      {/* اسم العميل */}
      <td data-label={t("العميل")} className="px-4 py-4">
        {reservation.name}
      </td>

      {/* الهاتف */}
      <td data-label={t("الهاتف")} className="px-4 py-4">
        {reservation.phone}
      </td>

      {/* الحالة */}
      <td data-label={t("الحالة")} className="px-4 py-4">
        <StageBadge status={reservation.status} />
      </td>

      {/* تاريخ الطلب */}
      <td data-label={t("تاريخ الطلب")} className="px-4 py-4">
        {new Date(reservation.created_at).toLocaleDateString(locale)}
        {reservation.viewing_at && (
          <span className="block mt-1 text-xs font-bold text-purple-800">
            {t("معاينة")}: {formatDateTime(reservation.viewing_at)}
          </span>
        )}
      </td>

      {/* المسؤول والمتابعة */}
      <td data-label={t("المسؤول")} className="px-4 py-4">
        <LeadOwnerCell lead={reservation} />
      </td>

      {/* الإجراءات */}
      <td data-label={t("الإجراءات")} className="px-4 py-4">
        <div className="flex justify-center gap-2">

          <button
            onClick={() => onView(reservation)}
            aria-label={t("عرض")}
            title={t("عرض")}
            className="w-10 h-10 rounded-lg hover:bg-zinc-100 flex items-center justify-center transition"
          >
            <Eye
              size={18}
              color={COFFEE.dark}
            />
          </button>

          {onDelete && <button
            onClick={() => onDelete(reservation.id)}
            aria-label={t("حذف")}
            title={t("حذف")}
            className="w-10 h-10 rounded-lg hover:bg-red-50 flex items-center justify-center transition"
          >
            <Trash2
              size={18}
              color="#DC2626"
            />
          </button>}

        </div>
      </td>

    </tr>
  );
}

export default ReservationRow;