import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { FINISHING_LABELS, FURNISHING_LABELS, STATUS_LABELS } from "../constants/propertyOptions";
import { useCompare } from "../hooks/useCompare";
import useSeo from "../hooks/useSeo";
import { getProperty } from "../services/propertyService";
import { fmtPrice, optimizeImage } from "../utils/helpers";
import { t, tl } from "../i18n";

const pricePerMeter = (p) =>
  p.category?.slug !== "rent" && p.area > 0 ? fmtPrice(Math.round(p.price / p.area)) : null;

const ROWS = [
  [t("السعر"), (p) => fmtPrice(p.price)],
  [t("سعر المتر"), pricePerMeter],
  [t("الحالة"), (p) => STATUS_LABELS[p.status]?.text],
  [t("المنطقة"), (p) => tl(p.location, "name")],
  [t("نوع العقار"), (p) => tl(p.property_type, "name")],
  [t("المساحة"), (p) => `${p.area} ${t("م²")}`],
  [t("الغرف"), (p) => p.rooms],
  [t("الحمامات"), (p) => p.bathrooms],
  [t("الدور"), (p) => p.floor],
  [t("البلكونات"), (p) => p.balconies],
  [t("التشطيب"), (p) => FINISHING_LABELS[p.finishing]],
  [t("الفرش"), (p) => FURNISHING_LABELS[p.furnishing]],
  [t("المميزات"), (p) => p.amenities?.map((a) => tl(a, "name")).join(t("، "))],
];

const orDash = (value) => (value === null || value === undefined || value === "" ? "—" : value);

function Compare() {
  const { ids, toggle, drop } = useCompare();
  // Every picked id ends up here: its property, or null when it could not be loaded.
  const [byId, setById] = useState({});
  useSeo({ title: t("مقارنة العقارات") });

  useEffect(() => window.scrollTo({ top: 0 }), []);

  const missing = ids.filter((id) => !(id in byId)).join(",");
  useEffect(() => {
    if (!missing) return undefined;
    let active = true;
    const wanted = missing.split(",");
    const gone = [];
    const load = (id) =>
      getProperty(id).catch((error) => {
        if (error.response?.status === 404) gone.push(Number(id));
        return null;
      });
    Promise.all(wanted.map(load)).then((found) => {
      if (!active) return;
      if (gone.length > 0) drop(gone); // deleted since the visitor picked it
      setById((prev) => ({ ...prev, ...Object.fromEntries(wanted.map((id, i) => [id, found[i]])) }));
    });
    return () => {
      active = false;
    };
  }, [missing, drop]);

  const properties = ids.map((id) => byId[id]).filter(Boolean);

  return (
    <div className="page">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-8" style={{ color: "var(--dark)" }}>{t("مقارنة العقارات")}</h1>

        {missing && <p className="text-zinc-500">{t("جاري التحميل...")}</p>}
        {!missing && properties.length === 0 && (
          <div className="text-center py-16">
            <p className="text-zinc-500 mb-6">{t("لسه مااخترتش عقارات. اضغط على علامة الميزان في أي عقار عشان تقارنه.")}</p>
            <Link to="/buy" className="btn btn--primary">{t("تصفح العقارات")}</Link>
          </div>
        )}

        {!missing && properties.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border bg-white" style={{ borderColor: "var(--line)" }}>
            <table className="w-full text-start" style={{ minWidth: 160 + properties.length * 200 }}>
              <thead>
                <tr>
                  <td className="p-4 w-36" />
                  {properties.map((p) => (
                    <th key={p.id} scope="col" className="p-4 align-top text-start">
                      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-zinc-100 mb-3">
                        {p.images?.[0] && (
                          <img src={optimizeImage(p.images[0].image_url, 300)} alt="" className="w-full h-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() => toggle(p.id)}
                          aria-label={t("شيل {name} من المقارنة", { name: tl(p, "title") })}
                          className="absolute top-2 end-2 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <Link to={`/property/${p.id}`} className="font-extrabold hover:underline" style={{ color: "var(--dark)" }}>
                        {tl(p, "title")}
                      </Link>
                      <span className="block text-sm text-zinc-500 font-normal" dir="ltr" style={{ textAlign: "start" }}>{p.code}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, read]) => (
                  <tr key={label} className="border-t" style={{ borderColor: "var(--line)" }}>
                    <th scope="row" className="p-4 text-start text-sm text-zinc-500 font-bold">{label}</th>
                    {properties.map((p) => (
                      <td key={p.id} className="p-4 font-semibold" style={{ color: "var(--dark)" }}>{orDash(read(p))}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Compare;
