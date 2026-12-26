import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Type } from "lucide-react";
import Swal from "sweetalert2";
import siteTextGroups from "../data/siteTexts.json";
import { COFFEE } from "../constants/constants";
import { getSiteTexts, saveSiteTexts } from "../services/siteTextService";
import { t } from "../i18n";
import SiteTextGroup from "../components/siteTexts/SiteTextGroup";
import SiteTextsSaveBar from "../components/siteTexts/SiteTextsSaveBar";
import { isCustomised, sameValue, searchText, valueOf } from "../components/siteTexts/siteTextUtils";

const groupTitle = Object.fromEntries(siteTextGroups.map((g) => [g.id, g.title]));
const groupTitles = (ids) => ids.map((id) => t(groupTitle[id])).join("، ");

/**
 * "نصوص الموقع": every built-in text of the store, page by page, editable in
 * Arabic and English. Saved edits show on the store from the next page load.
 */
function SiteTexts() {
  const [saved, setSaved] = useState({});
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [onlyCustomised, setOnlyCustomised] = useState(false);
  const [openGroups, setOpenGroups] = useState(() => new Set([siteTextGroups[0]?.id]));

  const load = useCallback(async () => {
    try {
      setSaved(await getSiteTexts());
    } catch {
      Swal.fire({ icon: "error", title: t("تعذر تحميل النصوص"), confirmButtonColor: COFFEE.gold });
    } finally {
      setLoading(false);
    }
  }, []);

  const dirtyKeys = useMemo(
    () => Object.keys(drafts).filter((key) => !sameValue(drafts[key], valueOf(saved, key))),
    [drafts, saved],
  );

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return siteTextGroups
      .map((group, index) => {
        const items = group.items
          .map((item) => {
            const value = drafts[item.key] ?? valueOf(saved, item.key);
            return {
              item,
              value,
              customised: isCustomised(valueOf(saved, item.key)),
              dirty: dirtyKeys.includes(item.key),
            };
          })
          .filter((e) => (!onlyCustomised || e.customised || e.dirty) && (!q || searchText(e.item, e.value).includes(q)));
        return { group, number: index + 1, items };
      })
      .filter((g) => g.items.length);
  }, [saved, drafts, dirtyKeys, query, onlyCustomised]);

  const filtering = Boolean(query.trim()) || onlyCustomised;

  const handleChange = useCallback((key, value) => setDrafts((d) => ({ ...d, [key]: value })), []);
  const handleReset = useCallback((key) => setDrafts((d) => ({ ...d, [key]: { ar: "", en: "" } })), []);

  const toggleGroup = (id) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const jumpTo = (id) => {
    setOpenGroups((prev) => new Set(prev).add(id));
    requestAnimationFrame(() => document.getElementById(`texts-${id}`)?.scrollIntoView({ behavior: "smooth" }));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const texts = dirtyKeys.map((key) => ({ key, ...drafts[key] }));
      setSaved(await saveSiteTexts(texts));
      setDrafts({});
      Swal.fire({
        icon: "success",
        title: t("تم حفظ النصوص"),
        text: t("التعديلات هتظهر في الموقع أول ما الصفحة تتفتح من جديد."),
        confirmButtonColor: COFFEE.gold,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("تعذر حفظ النصوص"),
        text: error.response?.data?.message || "",
        confirmButtonColor: COFFEE.gold,
      });
    } finally {
      setSaving(false);
    }
  };

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirtyKeys.length) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirtyKeys.length]);

  useEffect(() => {
    load();
  }, [load]);

  const total = siteTextGroups.reduce((n, g) => n + g.items.length, 0);
  const customisedTotal = Object.keys(saved).length;

  return (
    <div className="p-8">
      <header className="mb-8">
        <div className="mb-2 flex items-center gap-4">
          <Type size={34} style={{ color: COFFEE.gold }} />
          <h1 className="text-4xl font-extrabold" style={{ color: COFFEE.dark }}>
            {t("نصوص الموقع")}
          </h1>
        </div>
        <p className="max-w-3xl text-lg text-zinc-500">
          {t("كل الكلام اللي بيظهر في الموقع، مترتب حسب الصفحة. اكتب النص الجديد بالعربي أو الإنجليزي، والخانة الفاضية بتفضل على النص الأصلي.")}
        </p>
        <p className="mt-2 text-sm font-bold" style={{ color: COFFEE.mid }}>
          {t("{total} نص في {groups} صفحة · {custom} متعدّل", {
            total,
            groups: siteTextGroups.length,
            custom: customisedTotal,
          })}
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <label className="relative min-w-64 flex-1">
          <span className="sr-only">{t("دوّر على نص")}</span>
          <Search size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("دوّر على نص بالعربي أو الإنجليزي...")}
            className="min-h-12 w-full rounded-2xl border bg-white py-2 pe-4 ps-12 outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
            style={{ borderColor: COFFEE.line }}
          />
        </label>
        <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border bg-white px-4 py-2 font-bold" style={{ borderColor: COFFEE.line, color: COFFEE.mid }}>
          <input
            type="checkbox"
            checked={onlyCustomised}
            onChange={(e) => setOnlyCustomised(e.target.checked)}
            className="h-4 w-4 accent-[#0F766E]"
          />
          {t("النصوص المتعدّلة بس")}
        </label>
      </div>

      <nav aria-label={t("صفحات الموقع")} className="mb-8 flex flex-wrap gap-2">
        {siteTextGroups.map((g, i) => (
          <button
            key={g.id}
            type="button"
            onClick={() => jumpTo(g.id)}
            className="rounded-2xl border bg-white px-4 py-2 text-sm font-bold transition hover:border-[#0F766E] hover:text-[#0F766E]"
            style={{ borderColor: COFFEE.line, color: COFFEE.mid }}
          >
            {i + 1}. {t(g.title)}
          </button>
        ))}
      </nav>

      {loading ? (
        <p className="py-16 text-center text-zinc-500">{t("جاري تحميل النصوص...")}</p>
      ) : groups.length === 0 ? (
        <p className="rounded-2xl border bg-white py-16 text-center text-zinc-500" style={{ borderColor: COFFEE.line }}>
          {t("مفيش نصوص بالبحث ده")}
        </p>
      ) : (
        <div className="space-y-4">
          {groups.map(({ group, number, items }) => (
            <SiteTextGroup
              key={group.id}
              group={group}
              number={number}
              items={items}
              open={filtering || openGroups.has(group.id)}
              onToggle={() => toggleGroup(group.id)}
              rowProps={{ onChange: handleChange, onReset: handleReset, groupTitles }}
            />
          ))}
        </div>
      )}

      <SiteTextsSaveBar
        count={dirtyKeys.length}
        saving={saving}
        onSave={handleSave}
        onDiscard={() => setDrafts({})}
      />
    </div>
  );
}

export default SiteTexts;
