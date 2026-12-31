import { t } from "../i18n";

/**
 * What a supervisor can be allowed to do. Keep in step with
 * backend/app/Support/Permissions.php, which is what really enforces it.
 */
export const PERMISSIONS = {
  propertiesManage: "properties.manage",
  propertiesDelete: "properties.delete",
  categoriesManage: "categories.manage",
  locationsManage: "locations.manage",
  reservationsManage: "reservations.manage",
  reservationsDelete: "reservations.delete",
  needsManage: "need_requests.manage",
  needsDelete: "need_requests.delete",
  messagesManage: "contact_messages.manage",
  messagesDelete: "contact_messages.delete",
  submissionsManage: "property_submissions.manage",
  submissionsDelete: "property_submissions.delete",
  statisticsView: "statistics.view",
  siteTextsManage: "site_texts.manage",
  settingsManage: "settings.manage",
};

const P = PERMISSIONS;

/** Permissions as shown in the user form. `deleteKey` also needs `key`. */
export const PERMISSION_SECTIONS = [
  { key: P.propertiesManage, title: t("العقارات"), hint: t("إضافة وتعديل العقارات وصورها ومميزاتها"), deleteKey: P.propertiesDelete },
  { key: P.reservationsManage, title: t("طلبات الحجز"), hint: t("متابعة الطلبات وتغيير حالتها وكتابة ملاحظات"), deleteKey: P.reservationsDelete },
  { key: P.needsManage, title: t("طلبات محتاج إيه؟"), hint: t("متابعة الطلبات وتغيير حالتها وكتابة ملاحظات"), deleteKey: P.needsDelete },
  { key: P.messagesManage, title: t("رسائل التواصل"), hint: t("مشاهدة الرسائل وتغيير حالتها"), deleteKey: P.messagesDelete },
  { key: P.submissionsManage, title: t("عقارات معروضة من أصحابها"), hint: t("مراجعة العروض ونشرها في الموقع"), deleteKey: P.submissionsDelete },
  { key: P.categoriesManage, title: t("الأقسام"), hint: t("إضافة وتعديل وحذف الأقسام وأنواع العقارات") },
  { key: P.locationsManage, title: t("الأماكن"), hint: t("إضافة وتعديل وحذف الأماكن") },
  { key: P.statisticsView, title: t("الإحصائيات"), hint: t("مشاهدة صفحة الإحصائيات") },
  { key: P.siteTextsManage, title: t("نصوص الموقع"), hint: t("تعديل النصوص اللي بتظهر للعملاء") },
  { key: P.settingsManage, title: t("إعدادات الموقع"), hint: t("تعديل بيانات التواصل والسوشيال ميديا") },
];

export const ALL_PERMISSIONS = PERMISSION_SECTIONS.flatMap(({ key, deleteKey }) =>
  deleteKey ? [key, deleteKey] : [key]
);

/**
 * Turn one permission on or off, keeping "delete" and its section consistent.
 * @param {string[]} selected
 * @param {string} permission
 * @returns {string[]}
 */
export function togglePermission(selected, permission) {
  const section = PERMISSION_SECTIONS.find(
    ({ key, deleteKey }) => key === permission || deleteKey === permission
  );
  const turningOff = selected.includes(permission);
  const affected = turningOff
    ? [permission, ...(permission === section.key && section.deleteKey ? [section.deleteKey] : [])]
    : [section.key, permission];
  const rest = selected.filter((item) => !affected.includes(item));
  return turningOff ? rest : [...new Set([...rest, ...affected])];
}
