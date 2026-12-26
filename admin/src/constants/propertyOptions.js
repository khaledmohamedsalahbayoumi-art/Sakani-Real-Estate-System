import { t } from "../i18n";
/** Labels shared by the public listing, filters and property page. */

export const FINISHING_LABELS = {
  super_lux: t("سوبر لوكس"),
  lux: t("لوكس"),
  semi_finished: t("نصف تشطيب"),
  red_brick: t("طوب أحمر"),
};

export const FURNISHING_LABELS = {
  furnished: t("مفروش"),
  unfurnished: t("غير مفروش"),
};

export const STATUS_LABELS = {
  available: { text: t("متاح"), color: "#2E7D32", bg: "#DCFCE7" },
  reserved: { text: t("محجوز"), color: "#0F766E", bg: "#FEF3C7" },
  sold: { text: t("تم البيع"), color: "#8B1E1E", bg: "#FEE2E2" },
  rented: { text: t("تم التأجير"), color: "#8B1E1E", bg: "#FEE2E2" },
};

/** Must match Property::SORTS on the backend. */
export const SORT_OPTIONS = [
  { value: "newest", label: t("الأحدث") },
  { value: "price_asc", label: t("السعر: من الأقل") },
  { value: "price_desc", label: t("السعر: من الأعلى") },
  { value: "area_desc", label: t("المساحة الأكبر") },
  { value: "most_viewed", label: t("الأكثر مشاهدة") },
];

export const ROOM_OPTIONS = [1, 2, 3, 4];
