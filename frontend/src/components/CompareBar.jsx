import { Scale, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useCompare } from "../hooks/useCompare";
import { COFFEE } from "../constants/constants";
import { t } from "../i18n";

/**
 * Shows once a property is picked for comparison, on every page but the comparison.
 * On phones it sits above the WhatsApp and back-to-top buttons.
 */
function CompareBar() {
  const { ids, clear } = useCompare();
  const { pathname } = useLocation();
  if (ids.length === 0 || pathname === "/compare") return null;

  return (
    <div
      role="region"
      aria-label={t("المقارنة")}
      className="fixed bottom-24 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full py-2 ps-5 pe-2 shadow-2xl text-white whitespace-nowrap"
      style={{ backgroundColor: COFFEE.darkest }}
    >
      <Scale className="w-5 h-5" aria-hidden="true" />
      {ids.length === 1 ? (
        <span className="text-sm font-bold py-2">{t("اختار عقار كمان للمقارنة")}</span>
      ) : (
        <Link to="/compare" className="btn btn--primary">{t("قارن {n} عقارات", { n: ids.length })}</Link>
      )}
      <button type="button" onClick={clear} aria-label={t("إلغاء المقارنة")} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

export default CompareBar;
