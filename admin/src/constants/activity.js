import { t } from "../i18n";

/** Keep in step with backend/app/Support/ActivityRecorder.php. */
export const ACTIVITY_ACTIONS = {
  created: { label: t("أضاف"), className: "bg-green-100 text-green-800" },
  updated: { label: t("عدّل"), className: "bg-blue-100 text-blue-800" },
  deleted: { label: t("حذف"), className: "bg-red-100 text-red-800" },
};

export const ACTIVITY_SUBJECTS = {
  property: t("عقار"),
  property_image: t("صورة عقار"),
  reservation: t("طلب حجز"),
  need_request: t("طلب محتاج إيه"),
  lead_note: t("ملاحظة على طلب"),
  contact_message: t("رسالة تواصل"),
  property_submission: t("عقار معروض من مالكه"),
  category: t("قسم"),
  property_type: t("نوع عقار"),
  location: t("مكان"),
  amenity: t("ميزة"),
  setting: t("إعدادات الموقع"),
  site_text: t("نص في الموقع"),
  user: t("مستخدم"),
};

const FIELD_LABELS = {
  title: t("الاسم"),
  name: t("الاسم"),
  description: t("الوصف"),
  price: t("السعر"),
  status: t("الحالة"),
  assigned_to: t("المسؤول"),
  follow_up_at: t("ميعاد المتابعة الجاية"),
  viewing_at: t("ميعاد المعاينة"),
  featured: t("التمييز"),
  images_order: t("ترتيب الصور"),
  area: t("المساحة"),
  rooms: t("الغرف"),
  bathrooms: t("الحمامات"),
  floor: t("الدور"),
  balconies: t("البلكونات"),
  finishing: t("التشطيب"),
  furnishing: t("الفرش"),
  latitude: t("المكان على الخريطة"),
  longitude: t("المكان على الخريطة"),
  video_url: t("الفيديو"),
  video_public_id: t("الفيديو"),
  property_id: t("العقار"),
  category_id: t("القسم"),
  property_type_id: t("نوع العقار"),
  location_id: t("المكان"),
  username: t("اسم المستخدم"),
  password: t("كلمة المرور"),
  role: t("الصلاحية"),
  permissions: t("الصلاحيات"),
  position: t("المسمى الوظيفي"),
  phone: t("الهاتف"),
  ar: t("بالعربي"),
  en: t("بالإنجليزي"),
};

/** Names of the changed fields, without repeats. @param {string[]|null} fields */
export const describeChanges = (fields) =>
  [...new Set((fields || []).map((field) => FIELD_LABELS[field] || field))].join(t("، "));
