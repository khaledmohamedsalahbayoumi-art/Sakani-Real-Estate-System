import { Save, Undo2 } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

/** Bar pinned to the bottom of the screen while there are unsaved edits. */
function SiteTextsSaveBar({ count, saving, onSave, onDiscard }) {
  if (!count) return null;

  return (
    // Fixed rather than sticky: the dashboard scrolls the whole window, and the
    // spacer keeps the last rows from hiding under the bar. 20rem = sidebar + gap.
    <div className="h-24">
      <div
        className="fixed bottom-4 end-8 start-80 z-30 flex flex-wrap items-center gap-4 rounded-2xl px-6 py-4 shadow-xl"
        style={{ background: COFFEE.darkest, color: "#fff" }}
        role="status"
      >
        <p className="flex-1 font-bold">
          {t("عندك {count} تعديل مش محفوظ", { count })}
        </p>
        <button
          type="button"
          onClick={onDiscard}
          disabled={saving}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl px-4 py-2 font-bold text-zinc-200 transition hover:bg-white/10 disabled:opacity-50"
        >
          <Undo2 size={18} />
          {t("تراجع")}
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          aria-busy={saving}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl px-6 py-2 font-extrabold transition hover:opacity-90 disabled:opacity-60"
          style={{ background: COFFEE.goldLight, color: COFFEE.darkest }}
        >
          <Save size={18} />
          {saving ? t("جاري الحفظ...") : t("حفظ التعديلات")}
        </button>
      </div>
    </div>
  );
}

export default SiteTextsSaveBar;
