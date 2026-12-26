import { ChevronDown } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";
import SiteTextRow from "./SiteTextRow";

/** A collapsible card holding every text of one store page. */
function SiteTextGroup({ group, number, items, open, onToggle, rowProps }) {
  const customisedCount = items.filter((i) => i.customised).length;
  const dirtyCount = items.filter((i) => i.dirty).length;

  return (
    <section
      id={`texts-${group.id}`}
      className="scroll-mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm"
      style={{ borderColor: COFFEE.line }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-6 py-4 text-start transition hover:bg-zinc-50"
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold"
          style={{ background: COFFEE.gold, color: COFFEE.onAccent }}
        >
          {number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-extrabold" style={{ color: COFFEE.dark }}>
            {t(group.title)}
          </span>
          <span className="block text-sm" style={{ color: COFFEE.stone }}>
            {t("{count} نص", { count: items.length })}
            {customisedCount > 0 && ` · ${t("{count} متعدّل", { count: customisedCount })}`}
            {dirtyCount > 0 && ` · ${t("{count} مش محفوظ", { count: dirtyCount })}`}
          </span>
        </span>
        <ChevronDown
          size={22}
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          style={{ color: COFFEE.mid }}
        />
      </button>

      {open &&
        items.map((entry) => (
          <SiteTextRow
            key={entry.item.key}
            item={entry.item}
            value={entry.value}
            customised={entry.customised}
            dirty={entry.dirty}
            {...rowProps}
          />
        ))}
    </section>
  );
}

export default SiteTextGroup;
