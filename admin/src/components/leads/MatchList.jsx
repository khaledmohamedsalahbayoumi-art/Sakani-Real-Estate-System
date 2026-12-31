import { useEffect, useState } from "react";
import { t } from "../../i18n";

const MATCH_LABELS = {
  location: t("المنطقة"),
  type: t("نوع العقار"),
  rooms: t("الغرف"),
  area: t("المساحة"),
};

/**
 * Suggestions from the server, best first, each with what suits the customer.
 * @param {{ title: string, emptyText: string, load: () => Promise<object[]>, renderItem: (item: object) => React.ReactNode }} props
 *   `load` must keep its identity between renders.
 */
function MatchList({ title, emptyText, load, renderItem }) {
  const [state, setState] = useState({ items: null, failed: false });

  useEffect(() => {
    let active = true;
    load()
      .then((items) => active && setState({ items, failed: false }))
      .catch((error) => {
        console.error(error);
        if (active) setState({ items: [], failed: true });
      });
    return () => {
      active = false;
    };
  }, [load]);

  const { items, failed } = state;
  return (
    <section>
      <h3 className="text-xl font-bold mb-4 text-zinc-800">
        {title} {items?.length > 0 && `(${items.length})`}
      </h3>
      {items === null && <p className="text-zinc-500">{t("جاري التحميل...")}</p>}
      {items?.length === 0 && (
        <p className="text-zinc-500">{failed ? t("تعذر تحميل المطابقات") : emptyText}</p>
      )}
      <ul className="space-y-3">
        {items?.map((item) => (
          <li key={item.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            {renderItem(item)}
            <div className="mt-2 flex flex-wrap gap-2">
              {item.matched.map((key) => (
                <span key={key} className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
                  ✓ {MATCH_LABELS[key]}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MatchList;
