import { LEAD_STAGES } from "../../constants/leadStages";
import { OWNER_MINE, OWNER_NONE } from "../../utils/leads";
import { t } from "../../i18n";

const selectClass =
  "w-full rounded-xl border border-zinc-300 px-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white appearance-none cursor-pointer transition";
const labelClass = "block text-base font-bold mb-2.5 text-zinc-600";

/** Stage, responsible person and "due today" filters, laid out by the toolbar's grid. */
function LeadFilters({ filters, onChange, assignees }) {
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });

  return (
    <>
      <label>
        <span className={labelClass}>{t("حالة الطلب")}</span>
        <select value={filters.status} onChange={set("status")} className={selectClass}>
          <option value="">{t("كل الحالات")}</option>
          {LEAD_STAGES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label>
        <span className={labelClass}>{t("المسؤول")}</span>
        <select value={filters.owner} onChange={set("owner")} className={selectClass}>
          <option value="">{t("كل الموظفين")}</option>
          <option value={OWNER_MINE}>{t("طلباتي أنا")}</option>
          <option value={OWNER_NONE}>{t("من غير مسؤول")}</option>
          {assignees.map(({ id, username }) => (
            <option key={id} value={id}>{username}</option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-3 self-end min-h-[54px] cursor-pointer font-bold text-zinc-700">
        <input
          type="checkbox"
          checked={filters.dueOnly}
          onChange={(e) => onChange({ ...filters, dueOnly: e.target.checked })}
          className="w-5 h-5 accent-teal-700"
        />
        {t("محتاجة متابعة النهارده")}
      </label>
    </>
  );
}

export default LeadFilters;
