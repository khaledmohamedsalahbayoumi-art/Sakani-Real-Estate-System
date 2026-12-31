import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { t } from "../i18n";

const STORAGE_KEY = "sakani:compare";
export const MAX_COMPARE = 3;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(Number.isInteger).slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export const CompareContext = createContext({ ids: [], toggle: () => {}, drop: () => {}, clear: () => {} });

/** Properties the visitor picked to compare, kept in this browser. */
export const useCompare = () => useContext(CompareContext);

/** State behind CompareContext; used once, in App. */
export function useCompareState() {
  const [ids, setIds] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (error) {
      console.error(error);
    }
  }, [ids]);

  const toggle = useCallback(
    (id) => {
      if (!ids.includes(id) && ids.length >= MAX_COMPARE) {
        toast.error(t("تقدر تقارن {n} عقارات بس في المرة", { n: MAX_COMPARE }));
        return;
      }
      setIds(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
    },
    [ids]
  );
  const drop = useCallback((gone) => setIds((prev) => prev.filter((id) => !gone.includes(id))), []);
  const clear = useCallback(() => setIds([]), []);

  return useMemo(() => ({ ids, toggle, drop, clear }), [ids, toggle, drop, clear]);
}
