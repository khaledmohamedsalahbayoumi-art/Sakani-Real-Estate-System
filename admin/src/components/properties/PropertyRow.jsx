import { Eye, Pencil, Trash2 } from "lucide-react";
import PropertyStatus from "./PropertyStatus";
import { COFFEE } from "../../constants/constants";
import { optimizeImage } from "../../utils/helpers";
import { t } from "../../i18n";

function PropertyRow({
  property,
  onPreview,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <tr className="border-t border-zinc-100 hover:bg-zinc-50 transition">
      <td data-label={t("الصورة")} className="px-4 py-4">
{property.images?.length ? (
  <img
    src={optimizeImage(property.images[0].image_url, 80)}
    alt={property.title}
    className="w-20 h-14 rounded-lg object-cover bg-zinc-100"
  />
) : (
  <div className="w-20 h-14 rounded-lg bg-zinc-100 flex items-center justify-center text-xs">
    {t("لا توجد صورة")}
  </div>
)}
      </td>

      <td data-label={t("اسم العقار")} className="px-4 py-4 font-bold text-zinc-800 truncate" title={property.title}>
        {property.title}
        <span className="block text-xs font-bold text-teal-800" dir="ltr">{property.code}</span>
      </td>

      <td data-label={t("النوع")} className="px-4 py-4 whitespace-nowrap">
        {property.category?.name}
      </td>

      <td data-label={t("المكان")} className="px-4 py-4 truncate" title={property.location?.name}>
        {property.location?.name}
      </td>

      <td data-label={t("السعر")} className="px-4 py-4 whitespace-nowrap font-semibold">
        {property.price?.toLocaleString()} {t("ج.م")}
      </td>

      <td data-label={t("الحالة")} className="px-4 py-4">
        <PropertyStatus
          value={property.status}
          onChange={onStatusChange && ((status) => onStatusChange(property.id, status))}
        />
      </td>

      <td data-label={t("الإجراءات")} className="px-4 py-4">
        <div className="flex justify-center gap-1.5">
          <button
            onClick={() => onPreview(property)}
            aria-label={t("عرض")}
            title={t("عرض")}
            className="w-9 h-9 rounded-lg hover:bg-zinc-100 flex items-center justify-center transition"
          >
            <Eye size={18} color={COFFEE.dark} />
          </button>

          {onEdit && <button
            onClick={() => onEdit(property)}
            aria-label={t("تعديل")}
            title={t("تعديل")}
            className="w-9 h-9 rounded-lg hover:bg-teal-50 flex items-center justify-center transition"
          >
            <Pencil size={18} color={COFFEE.gold} />
          </button>}

          {onDelete && <button
            onClick={() => onDelete(property.id)}
            aria-label={t("حذف")}
            title={t("حذف")}
            className="w-9 h-9 rounded-lg hover:bg-red-50 flex items-center justify-center transition"
          >
            <Trash2 size={18} color="#DC2626" />
          </button>}
        </div>
      </td>
    </tr>
  );
}

export default PropertyRow;