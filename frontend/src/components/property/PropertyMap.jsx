import { ExternalLink } from "lucide-react";
import { t, tl } from "../../i18n";

/**
 * Map for one property. Uses the exact coordinates when the admin saved them,
 * otherwise the area name (marked as approximate). Renders nothing if neither.
 * The iframe is lazy so it costs nothing until the visitor scrolls to it.
 * @param {{ property: { latitude?: number|string|null, longitude?: number|string|null, location?: object } }} props
 */
function PropertyMap({ property }) {
  const hasCoords = property.latitude != null && property.longitude != null;
  const area = tl(property.location, "name");
  const query = hasCoords ? `${property.latitude},${property.longitude}` : area ? `${area}، مصر` : "";
  if (!query) return null;

  const encoded = encodeURIComponent(query);
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border aspect-[16/10] bg-zinc-100" style={{ borderColor: "var(--line)" }}>
        <iframe
          title={t("مكان العقار على الخريطة")}
          src={`https://maps.google.com/maps?q=${encoded}&z=${hasCoords ? 16 : 13}&output=embed`}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span style={{ color: "var(--text-muted)" }}>
          {hasCoords ? t("المكان بالظبط") : t("المنطقة التقريبية")}
        </span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encoded}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--link"
        >
          {t("افتح في خرائط جوجل")} <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default PropertyMap;
