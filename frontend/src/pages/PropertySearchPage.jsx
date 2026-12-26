import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX, RotateCcw } from "lucide-react";
import { COFFEE } from "../constants/constants";
import { searchProperties } from "../services/propertyService";
import { getLocations } from "../services/locationService";
import { getPropertyTypes } from "../services/propertyTypeService";
import PropertyCard from "../components/PropertyCard";
import SectionHeader from "../components/SectionHeader";
import PropertyFilters from "../components/search/PropertyFilters";
import { Pagination, PropertyCardSkeleton } from "../components/search/ResultsStates";
import useSeo from "../hooks/useSeo";
import { locale, t } from "../i18n";

/** Keys the page reads from / writes to the URL. */
const FILTER_KEYS = ["q", "location_id", "property_type_id", "min_price", "max_price", "min_area", "rooms", "finishing", "furnishing", "sort", "page"];
const PER_PAGE = 12;

/** "buy" and "sell" share the same listings on the backend. */
const CATEGORY_SLUGS = { buy: ["buy", "sell"], rent: ["rent"] };

function readFilters(params) {
  return Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || ""]));
}

/**
 * Public listing page with server-side search, filters and pagination.
 * @param {{ category: "buy"|"rent", title: string, subtitle: string, icon: any,
 *           favorites: Set<number>, onToggleFav: (id:number)=>void, onOpen: (p:object)=>void }} props
 */
// eslint-disable-next-line no-unused-vars
function PropertySearchPage({ category, title, subtitle, eyebrow, icon: Icon, favorites, onToggleFav, onOpen }) {
  useSeo({ title, description: subtitle });
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);

  const [reloadToken, setReloadToken] = useState(0);
  // The response is stored with the search it answers; anything else means "loading".
  const [response, setResponse] = useState({ key: null, status: "loading", result: null });
  const [locations, setLocations] = useState([]);
  const [types, setTypes] = useState([]);
  const isRent = category === "rent";

  const requestKey = `${category}|${params.toString()}|${reloadToken}`;
  const status = response.key === requestKey ? response.status : "loading"; // loading | ready | error
  const result = response.result || { data: [], total: 0, current_page: 1, last_page: 1 };

  // Filter options load once; a failure only hides that option list.
  useEffect(() => {
    getLocations().then((d) => setLocations(Array.isArray(d) ? d : [])).catch(() => setLocations([]));
    getPropertyTypes()
      .then((d) => {
        const slugs = CATEGORY_SLUGS[category] || [category];
        setTypes((Array.isArray(d) ? d : []).filter((type) => slugs.includes(type.category?.slug)));
      })
      .catch(() => setTypes([]));
  }, [category]);

  useEffect(() => {
    let cancelled = false; // a newer search started before this one answered
    searchProperties({ ...filters, category, per_page: PER_PAGE })
      .then((data) => !cancelled && setResponse({ key: requestKey, status: "ready", result: data }))
      .catch(() => !cancelled && setResponse((prev) => ({ key: requestKey, status: "error", result: prev.result })));
    return () => {
      cancelled = true;
    };
  }, [filters, category, requestKey]);

  const reload = useCallback(() => setReloadToken((n) => n + 1), []);

  useEffect(() => {
    window.addEventListener("sakani:properties-updated", reload);
    return () => window.removeEventListener("sakani:properties-updated", reload);
  }, [reload]);

  /** Merge a change into the URL; any filter change goes back to page 1. */
  const updateFilters = useCallback(
    (patch) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        if (!("page" in patch)) next.delete("page");
        return next;
      });
    },
    [setParams]
  );

  const goToPage = (page) => {
    updateFilters({ page: page > 1 ? String(page) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = () => setParams({});
  const hasFilters = FILTER_KEYS.some((k) => k !== "sort" && k !== "page" && filters[k]);

  return (
    <div className="page">
      <div className="max-w-7xl mx-auto">
        <div className="animate-heroFade">
          <SectionHeader as="h1" eyebrow={eyebrow || (isRent ? t("إيجار") : t("شراء"))} title={title} lead={subtitle} />
        </div>

        <PropertyFilters
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          locations={locations}
          types={types}
          isRent={isRent}
        />

        {status !== "error" && (
          <p className="text-sm font-bold mb-4" style={{ color: "var(--text-muted)" }} aria-live="polite">
            {status === "loading" ? t("جاري البحث...") : `${new Intl.NumberFormat(locale).format(result.total)} ${t("عقار")}`}
          </p>
        )}

        {status === "loading" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        )}

        {status === "error" && (
          <div className="text-center py-16">
            <p className="text-lg font-bold mb-4" style={{ color: COFFEE.dark }}>{t("حصلت مشكلة في تحميل العقارات.")}</p>
            <button type="button" onClick={reload} className="btn btn--primary">
              <RotateCcw className="w-4 h-4" />
              {t("حاول تاني")}
            </button>
          </div>
        )}

        {status === "ready" && result.data.length === 0 && (
          <div className="flex flex-col items-center text-center py-16 px-6 rounded-3xl border border-dashed" style={{ borderColor: "#E4E4E7" }}>
            <SearchX className="w-12 h-12 mb-4" style={{ color: COFFEE.gold }} />
            <h2 className="text-2xl font-extrabold mb-2" style={{ color: COFFEE.dark }}>
              {hasFilters ? t("مفيش عقارات مطابقة للبحث ده") : `${t("لا توجد عقارات")} ${isRent ? t("للإيجار") : t("للشراء")} ${t("حالياً")}`}
            </h2>
            <p className="text-zinc-500 mb-6">
              {hasFilters ? t("جرّب توسّع نطاق السعر أو تختار منطقة تانية.") : t("سيتم عرض العقارات هنا بمجرد إضافتها.")}
            </p>
            {hasFilters && (
              <button type="button" onClick={resetFilters} className="btn btn--secondary">
                {t("مسح الفلاتر")}
              </button>
            )}
          </div>
        )}

        {status === "ready" && result.data.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {result.data.map((p, i) => (
                <PropertyCard key={p.id} p={p} index={i} isFav={favorites?.has(p.id)} onToggleFav={onToggleFav} onOpen={onOpen} />
              ))}
            </div>
            <Pagination currentPage={result.current_page} lastPage={result.last_page} onPage={goToPage} />
          </>
        )}
      </div>
    </div>
  );
}

export default PropertySearchPage;
