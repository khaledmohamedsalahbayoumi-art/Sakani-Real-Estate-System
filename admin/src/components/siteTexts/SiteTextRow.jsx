import { RotateCcw } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

const LONG_TEXT = 60;

/**
 * One store text: its built-in wording and the admin's Arabic / English edits.
 * An empty field means "keep the built-in text", shown as the placeholder.
 */
function SiteTextRow({ item, value, customised, dirty, onChange, onReset, groupTitles }) {
  const long = item.key.length > LONG_TEXT || item.en.length > LONG_TEXT;
  const Field = long ? "textarea" : "input";
  const fieldClass =
    "w-full min-h-12 rounded-2xl border bg-white px-4 py-2 text-sm leading-6 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20";

  return (
    <div
      className="grid gap-4 border-t px-6 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-start"
      style={{ borderColor: COFFEE.line, background: dirty ? "#FFFBEB" : "transparent" }}
    >
      <div className="min-w-0">
        <p className="mb-1 text-xs font-bold" style={{ color: COFFEE.stone }}>
          {t("النص الأصلي")}
        </p>
        <p className="break-words text-sm font-semibold leading-6" style={{ color: COFFEE.dark }}>
          {item.key}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {dirty ? (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
              {t("تعديل غير محفوظ")}
            </span>
          ) : customised ? (
            <span className="rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: "#CCFBF1", color: COFFEE.gold }}>
              {t("متعدّل")}
            </span>
          ) : null}
          {item.alsoIn?.length > 0 && (
            <span className="text-xs" style={{ color: COFFEE.stone }}>
              {t("بيظهر كمان في: {pages}", { pages: groupTitles(item.alsoIn) })}
            </span>
          )}
        </div>
      </div>

      <label className="block min-w-0">
        <span className="mb-1 block text-xs font-bold" style={{ color: COFFEE.stone }}>
          {t("بالعربي")}
        </span>
        <Field
          dir="rtl"
          rows={long ? 3 : undefined}
          value={value.ar}
          placeholder={item.key}
          onChange={(e) => onChange(item.key, { ...value, ar: e.target.value })}
          className={fieldClass}
          style={{ borderColor: COFFEE.line }}
        />
      </label>

      <label className="block min-w-0">
        <span className="mb-1 block text-xs font-bold" style={{ color: COFFEE.stone }}>
          English
        </span>
        <Field
          dir="ltr"
          rows={long ? 3 : undefined}
          value={value.en}
          placeholder={item.en || item.key}
          onChange={(e) => onChange(item.key, { ...value, en: e.target.value })}
          className={fieldClass}
          style={{ borderColor: COFFEE.line }}
        />
      </label>

      <div className="flex lg:pt-6">
        <button
          type="button"
          onClick={() => onReset(item.key)}
          disabled={!customised && !dirty}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ color: COFFEE.mid }}
          title={t("رجّع النص الأصلي")}
        >
          <RotateCcw size={16} />
          <span className="lg:sr-only">{t("رجّع النص الأصلي")}</span>
        </button>
      </div>
    </div>
  );
}

export default SiteTextRow;
