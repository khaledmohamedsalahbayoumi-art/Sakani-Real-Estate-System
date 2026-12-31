import { ALL_PERMISSIONS, PERMISSION_SECTIONS, togglePermission } from "../constants/permissions";
import { t } from "../i18n";

const CHECKBOX_CLASS = "w-4 h-4 shrink-0 accent-teal-700 cursor-pointer";

/**
 * Tick what a supervisor may do.
 * @param {{ value: string[], onChange: (permissions: string[]) => void }} props
 */
function UserPermissionsField({ value, onChange }) {
  const allSelected = value.length === ALL_PERMISSIONS.length;
  const toggle = (permission) => onChange(togglePermission(value, permission));

  return (
    <fieldset className="border border-zinc-200 rounded-xl overflow-hidden">
      <legend className="sr-only">{t("صلاحيات المشرف")}</legend>
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-zinc-50 border-b border-zinc-200">
        <span className="text-xs font-bold text-zinc-700">
          {t("صلاحيات المشرف ({n} من {total})", { n: value.length, total: ALL_PERMISSIONS.length })}
        </span>
        <button
          type="button"
          onClick={() => onChange(allSelected ? [] : ALL_PERMISSIONS)}
          className="text-xs font-bold text-teal-700 hover:underline"
        >
          {allSelected ? t("إلغاء الكل") : t("اختيار الكل")}
        </button>
      </div>

      <ul className="divide-y divide-zinc-100">
        {PERMISSION_SECTIONS.map(({ key, title, hint, deleteKey }) => (
          <li key={key} className="flex items-center gap-3 px-4 py-2.5">
            <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
              <input type="checkbox" checked={value.includes(key)} onChange={() => toggle(key)} className={CHECKBOX_CLASS} />
              <span className="min-w-0">
                <span className="block text-sm font-bold text-zinc-800">{title}</span>
                <span className="block text-[11px] text-zinc-500">{hint}</span>
              </span>
            </label>
            {deleteKey && (
              <label className="flex items-center gap-1.5 text-xs font-bold text-red-700 cursor-pointer">
                <input
                  type="checkbox"
                  aria-label={`${t("حذف")}: ${title}`}
                  checked={value.includes(deleteKey)}
                  onChange={() => toggle(deleteKey)}
                  className={CHECKBOX_CLASS}
                />
                {t("حذف")}
              </label>
            )}
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

export default UserPermissionsField;
