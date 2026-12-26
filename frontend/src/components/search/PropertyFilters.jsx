import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X, MapPin } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { FINISHING_LABELS, FURNISHING_LABELS, ROOM_OPTIONS, SORT_OPTIONS } from "../../constants/propertyOptions";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import { t, tl } from "../../i18n";

const fieldClass =
  "w-full h-11 rounded-xl border bg-white px-3 text-sm font-semibold text-zinc-700 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20";

/** Text/number input that only reports its value after the user stops typing. */
function DebouncedInput({ value, onCommit, ...props }) {
  const [draft, setDraft] = useState(value ?? "");
  const [lastValue, setLastValue] = useState(value);
  const debounced = useDebouncedValue(draft, 450);

  // The URL changed from outside (reset, back button): show the new value.
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(value ?? "");
  }

  useEffect(() => {
    if (debounced !== (value ?? "")) onCommit(debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return <input {...props} value={draft} onChange={(e) => setDraft(e.target.value)} />;
}

function SelectField({ label, value, onChange, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-zinc-500">{label}</span>
      <select className={fieldClass} style={{ borderColor: "#E4E4E7" }} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}

function NumberField({ label, value, onCommit, placeholder }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-zinc-500">{label}</span>
      <DebouncedInput
        type="number"
        min="0"
        inputMode="numeric"
        className={fieldClass}
        style={{ borderColor: "#E4E4E7" }}
        placeholder={placeholder}
        value={value}
        onCommit={onCommit}
      />
    </label>
  );
}

/**
 * Filters bar for the public listing pages.
 * @param {{
 *   filters: Record<string, string>,
 *   onChange: (patch: Record<string, string>) => void,
 *   onReset: () => void,
 *   locations: Array<{id:number,name:string}>,
 *   types: Array<{id:number,name:string}>,
 *   isRent: boolean,
 * }} props
 */
function PropertyFilters({ filters, onChange, onReset, locations, types, isRent }) {
  const [open, setOpen] = useState(false);
  const set = (key) => (value) => onChange({ [key]: value });

  const advancedKeys = ["property_type_id", "min_price", "max_price", "min_area", "rooms", "finishing", "furnishing"];
  const activeCount = advancedKeys.filter((k) => filters[k]).length;
  const hasAny = activeCount > 0 || filters.q || filters.location_id;

  return (
    <div className="bg-white rounded-3xl border shadow-sm p-4 sm:p-5 mb-8" style={{ borderColor: "#E9EBEE" }}>
      {/* السطر الأول: بحث + ترتيب + زرار الفلاتر */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-zinc-500" />
          <DebouncedInput
            type="search"
            className={`${fieldClass} ps-10`}
            style={{ borderColor: "#E4E4E7" }}
            placeholder={t("ابحث باسم العقار أو الوصف...")}
            value={filters.q}
            onCommit={set("q")}
          />
        </div>

        <div className="flex gap-3">
          <select
            aria-label={t("الترتيب")}
            className={`${fieldClass} sm:w-48`}
            style={{ borderColor: "#E4E4E7" }}
            value={filters.sort || "newest"}
            onChange={(e) => set("sort")(e.target.value === "newest" ? "" : e.target.value)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="h-11 shrink-0 inline-flex items-center gap-2 rounded-xl px-4 text-sm font-bold transition hover:opacity-90"
            style={{ backgroundColor: open ? COFFEE.dark : COFFEE.cream, color: open ? "#fff" : COFFEE.dark }}
            aria-expanded={open}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {t("فلاتر")}
            {activeCount > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full text-[11px] flex items-center justify-center" style={{ backgroundColor: COFFEE.gold, color: COFFEE.onAccent }}>
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* المناطق كـ chips */}
      {locations.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pt-4 pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
          {[{ id: "", name: t("كل المناطق") }, ...locations].map((loc) => {
            const active = String(filters.location_id || "") === String(loc.id);
            return (
              <button
                key={loc.id || "all"}
                type="button"
                onClick={() => set("location_id")(String(loc.id))}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold border transition"
                style={
                  active
                    ? { backgroundColor: COFFEE.gold, borderColor: COFFEE.gold, color: COFFEE.onAccent }
                    : { backgroundColor: "#fff", borderColor: "#E4E4E7", color: COFFEE.mid }
                }
              >
                {loc.id !== "" && <MapPin className="w-3.5 h-3.5" />}
                {tl(loc, "name")}
              </button>
            );
          })}
        </div>
      )}

      {/* الفلاتر المتقدمة */}
      {open && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 mt-3 border-t animate-fadePop" style={{ borderColor: "#F0F1F3" }}>
          <SelectField label={t("نوع العقار")} value={filters.property_type_id} onChange={set("property_type_id")}>
            <option value="">{t("الكل")}</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>{tl(type, "name")}</option>
            ))}
          </SelectField>

          <NumberField label={isRent ? t("أقل إيجار") : t("أقل سعر")} placeholder={t("من")} value={filters.min_price} onCommit={set("min_price")} />
          <NumberField label={isRent ? t("أعلى إيجار") : t("أعلى سعر")} placeholder={t("إلى")} value={filters.max_price} onCommit={set("max_price")} />
          <NumberField label={t("أقل مساحة (م²)")} placeholder={t("مثلاً 120")} value={filters.min_area} onCommit={set("min_area")} />

          <SelectField label={t("عدد الغرف")} value={filters.rooms} onChange={set("rooms")}>
            <option value="">{t("أي عدد")}</option>
            {ROOM_OPTIONS.map((n) => (
              <option key={n} value={n}>{n}+ {t("غرف")}</option>
            ))}
          </SelectField>

          <SelectField label={t("التشطيب")} value={filters.finishing} onChange={set("finishing")}>
            <option value="">{t("الكل")}</option>
            {Object.entries(FINISHING_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </SelectField>

          <SelectField label={t("الفرش")} value={filters.furnishing} onChange={set("furnishing")}>
            <option value="">{t("الكل")}</option>
            {Object.entries(FURNISHING_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </SelectField>

          <div className="flex items-end">
            <button
              type="button"
              onClick={onReset}
              disabled={!hasAny}
              className="h-11 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border text-sm font-bold transition hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ borderColor: "#E4E4E7", color: COFFEE.dark }}
            >
              <X className="w-4 h-4" />
              {t("مسح الفلاتر")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PropertyFilters;
