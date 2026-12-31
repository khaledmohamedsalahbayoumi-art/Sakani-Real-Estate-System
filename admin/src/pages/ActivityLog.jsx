import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { COFFEE } from "../constants/constants";
import { ACTIVITY_ACTIONS, ACTIVITY_SUBJECTS, describeChanges } from "../constants/activity";
import { getActivityLogs } from "../services/activityService";
import { getUsers } from "../services/userService";
import { formatDateTime } from "../utils/dates";
import { errorToast } from "../utils/toast";
import { t } from "../i18n";

const selectClass =
  "rounded-xl border border-zinc-300 bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100";
const NO_FILTERS = { user_id: "", subject_type: "", action: "" };

/** Who added, changed or deleted what. Admins only. */
function ActivityLog() {
  const [filters, setFilters] = useState({ ...NO_FILTERS, page: 1 });
  const [result, setResult] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getUsers().then(setUsers).catch((error) => console.error(error));
  }, []);

  useEffect(() => {
    let active = true;
    getActivityLogs(filters)
      .then((data) => active && setResult(data))
      .catch((error) => {
        console.error(error);
        if (active) errorToast(t("تعذر تحميل سجل النشاط"));
      });
    return () => {
      active = false;
    };
  }, [filters]);

  const setFilter = (field) => (e) => setFilters({ ...filters, [field]: e.target.value, page: 1 });
  const goTo = (page) => setFilters({ ...filters, page });
  const logs = result?.data || [];

  return (
    <div className="p-8">
      <h1 className="flex items-center gap-3 text-3xl font-extrabold" style={{ color: COFFEE.dark }}>
        <History size={32} style={{ color: COFFEE.gold }} />
        {t("سجل النشاط")}
      </h1>
      <p className="text-zinc-500 mt-2 mb-8">{t("مين أضاف أو عدّل أو حذف إيه، وإمتى.")}</p>

      <div className="flex flex-wrap gap-4 mb-6">
        <select aria-label={t("المستخدم")} value={filters.user_id} onChange={setFilter("user_id")} className={selectClass}>
          <option value="">{t("كل المستخدمين")}</option>
          {users.map(({ id, username }) => <option key={id} value={id}>{username}</option>)}
        </select>
        <select aria-label={t("العنصر")} value={filters.subject_type} onChange={setFilter("subject_type")} className={selectClass}>
          <option value="">{t("كل الأنواع")}</option>
          {Object.entries(ACTIVITY_SUBJECTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select aria-label={t("الإجراء")} value={filters.action} onChange={setFilter("action")} className={selectClass}>
          <option value="">{t("كل الإجراءات")}</option>
          {Object.entries(ACTIVITY_ACTIONS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      <ul className="bg-white rounded-3xl shadow-sm border border-zinc-200 divide-y divide-zinc-100">
        {logs.length === 0 && (
          <li className="py-20 text-center text-zinc-500 font-semibold">
            {result ? t("مفيش نشاط متسجل") : t("جاري التحميل...")}
          </li>
        )}
        {logs.map((log) => {
          const action = ACTIVITY_ACTIONS[log.action];
          return (
            <li key={log.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4">
              <span className="font-bold text-zinc-800">{log.username}</span>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${action?.className}`}>{action?.label}</span>
              <span className="flex-1 min-w-[200px] text-zinc-700 break-words">
                {ACTIVITY_SUBJECTS[log.subject_type] || log.subject_type}
                {log.label && <strong className="ms-1">{log.label}</strong>}
                {log.changes?.length > 0 && (
                  <span className="block text-sm text-zinc-500">{describeChanges(log.changes)}</span>
                )}
              </span>
              <time dateTime={log.created_at} className="text-sm text-zinc-500">{formatDateTime(log.created_at)}</time>
            </li>
          );
        })}
      </ul>

      {result?.last_page > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button type="button" disabled={filters.page <= 1} onClick={() => goTo(filters.page - 1)} className="px-5 py-2.5 rounded-xl border bg-white font-bold disabled:opacity-40">
            {t("السابق")}
          </button>
          <span className="text-zinc-600">{t("صفحة {page} من {total}", { page: result.current_page, total: result.last_page })}</span>
          <button type="button" disabled={filters.page >= result.last_page} onClick={() => goTo(filters.page + 1)} className="px-5 py-2.5 rounded-xl border bg-white font-bold disabled:opacity-40">
            {t("التالي")}
          </button>
        </div>
      )}
    </div>
  );
}

export default ActivityLog;
