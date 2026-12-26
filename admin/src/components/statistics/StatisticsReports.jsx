import { Eye, Inbox, MapPinned } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { fmtNumber, t } from "../../i18n";

/** One labelled horizontal bar; width is relative to the biggest value. */
function Bar({ label, value, max, hint }) {
  const pct = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return (
    <li>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-semibold truncate" style={{ color: COFFEE.dark }} title={label}>{label}</span>
        <span className="font-bold shrink-0" style={{ color: COFFEE.gold }}>{fmtNumber(value)}</span>
      </div>
      {hint && <div className="text-xs text-zinc-500">{hint}</div>}
      <div className="mt-2 h-2 rounded-full bg-zinc-100" aria-hidden="true">
        <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: COFFEE.gold }} />
      </div>
    </li>
  );
}

function ReportCard({ icon: Icon, title, items, empty, loading }) {
  const max = Math.max(0, ...items.map((i) => i.value));
  return (
    <section className="bg-white rounded-2xl border shadow-sm p-6" style={{ borderColor: COFFEE.line }}>
      <h2 className="flex items-center gap-2 text-lg font-extrabold mb-6" style={{ color: COFFEE.dark }}>
        <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: COFFEE.gold }}>
          <Icon size={18} color={COFFEE.onAccent} aria-hidden="true" />
        </span>
        {title}
      </h2>
      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-8 rounded-lg bg-zinc-100 animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-zinc-500">{empty}</p>
      ) : (
        <ul className="space-y-4">
          {items.map((i) => <Bar key={i.key ?? i.name} label={i.name} value={i.value} max={max} hint={i.hint} />)}
        </ul>
      )}
    </section>
  );
}

/**
 * Demand reports: most viewed properties, requests per public form,
 * and the areas that attract the most requests.
 */
function StatisticsReports({ topViewed = [], bySource = [], byLocation = [], loading }) {
  const viewed = topViewed.map((p) => ({ key: p.id, name: p.title, value: p.views, hint: p.category ? t(p.category) : null }));
  const sources = bySource.map((s) => ({ key: s.key, name: t(s.name), value: s.value }));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
      <ReportCard icon={Eye} title={t("الأكتر مشاهدة")} items={viewed} empty={t("لسه مفيش مشاهدات.")} loading={loading} />
      <ReportCard icon={Inbox} title={t("الطلبات جاية منين")} items={sources} empty={t("لسه مفيش طلبات.")} loading={loading} />
      <ReportCard icon={MapPinned} title={t("أكتر المناطق طلبًا")} items={byLocation} empty={t("لسه مفيش طلبات.")} loading={loading} />
    </div>
  );
}

export default StatisticsReports;
