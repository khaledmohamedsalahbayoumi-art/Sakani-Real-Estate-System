import { ChevronLeft, ChevronRight } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

/** Placeholder card shown while results load. */
export function PropertyCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border animate-pulse" style={{ borderColor: "#eee" }} aria-hidden="true">
      <div className="h-48 bg-zinc-200/70" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 rounded bg-zinc-200" />
        <div className="h-3 w-1/2 rounded bg-zinc-100" />
        <div className="flex gap-3 pt-2">
          <div className="h-3 w-10 rounded bg-zinc-100" />
          <div className="h-3 w-10 rounded bg-zinc-100" />
          <div className="h-3 w-12 rounded bg-zinc-100" />
        </div>
        <div className="h-5 w-1/3 rounded bg-zinc-200 mt-2" />
      </div>
    </div>
  );
}

/** Page numbers around the current page, with "…" gaps. */
function pageWindow(current, last) {
  const pages = new Set([1, last, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["gap", p] : [p]));
}

/**
 * @param {{ currentPage: number, lastPage: number, onPage: (page: number) => void }} props
 */
export function Pagination({ currentPage, lastPage, onPage }) {
  if (lastPage <= 1) return null;

  const btn = "h-10 min-w-10 px-3 rounded-xl text-sm font-bold border transition disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <nav className="flex items-center justify-center gap-2 mt-10" aria-label={t("الصفحات")}>
      <button className={btn} style={{ borderColor: "#E4E4E7", color: COFFEE.dark }} disabled={currentPage <= 1} onClick={() => onPage(currentPage - 1)} aria-label={t("الصفحة السابقة")}>
        <ChevronRight className="ltr:-scale-x-100 w-4 h-4" />
      </button>

      {pageWindow(currentPage, lastPage).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-zinc-500">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={btn}
            style={
              p === currentPage
                ? { backgroundColor: COFFEE.dark, borderColor: COFFEE.dark, color: "#fff" }
                : { borderColor: "#E4E4E7", color: COFFEE.dark, backgroundColor: "#fff" }
            }
          >
            {p}
          </button>
        )
      )}

      <button className={btn} style={{ borderColor: "#E4E4E7", color: COFFEE.dark }} disabled={currentPage >= lastPage} onClick={() => onPage(currentPage + 1)} aria-label={t("الصفحة التالية")}>
        <ChevronLeft className="ltr:-scale-x-100 w-4 h-4" />
      </button>
    </nav>
  );
}
