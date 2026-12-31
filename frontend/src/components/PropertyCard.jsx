import { useState } from "react";
import { Heart, Bed, Bath, Maximize, MapPin, PlayCircle, Scale } from "lucide-react";
import { optimizeImage } from "../utils/helpers";
import { useCompare } from "../hooks/useCompare";
import { locale, t, tl } from "../i18n";

const STATUS_LABELS = {
  available: { text: t("متاح"), color: "#2E7D32" },
  reserved: { text: t("محجوز"), color: "#0F766E" },
  sold: { text: t("تم البيع"), color: "#8B1E1E" },
  rented: { text: t("تم التأجير"), color: "#8B1E1E" },
};

/* Intrinsic size of card images (4:3) so the browser reserves the space. */
const IMG_W = 640;
const IMG_H = 480;

function fmtPrice(price) {
  return new Intl.NumberFormat(locale).format(price);
}

/** The single property card used everywhere on the site. */
function PropertyCard({ p, isFav, onToggleFav, onOpen }) {
  const [imgError, setImgError] = useState(false);
  const { ids, toggle } = useCompare();
  const isCompared = ids.includes(p.id);

  const mainImage =
    !imgError && p.images && p.images.length > 0
      ? optimizeImage(p.images[0].image_url || p.images[0].path, 400)
      : null;

  const status = STATUS_LABELS[p.status] || STATUS_LABELS.available;
  const title = tl(p, "title");
  const open = () => onOpen && onOpen(p);

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={title}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
      className="card card--interactive group relative overflow-hidden"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
        {mainImage ? (
          <img
            src={mainImage}
            alt={title}
            width={IMG_W}
            height={IMG_H}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">{t("لا توجد صورة")}</div>
        )}

        {p.video_url && (
          <div className="absolute bottom-2 end-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-bold text-white">
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            {t("فيديو")}
          </div>
        )}

        <div
          className="absolute top-2 start-2 rounded-full px-2 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: status.color }}
        >
          {status.text}
        </div>

        <button
          type="button"
          aria-label={isFav ? t("إزالة من المفضلة") : t("إضافة للمفضلة")}
          aria-pressed={!!isFav}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav && onToggleFav(p.id);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          className="absolute top-2 end-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm"
        >
          <Heart className="h-4 w-4" aria-hidden="true" fill={isFav ? "var(--gold)" : "none"} style={{ color: "var(--gold-ink)" }} />
        </button>

        <button
          type="button"
          aria-label={isCompared ? t("شيل من المقارنة") : t("ضيف للمقارنة")}
          aria-pressed={isCompared}
          onClick={(e) => {
            e.stopPropagation();
            toggle(p.id);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          className={`absolute top-14 end-2 flex h-10 w-10 items-center justify-center rounded-full shadow-sm ${isCompared ? "bg-teal-700 text-white" : "bg-white/90 text-teal-800"}`}
        >
          <Scale className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-4">
        <h3 dir="auto" className="mb-1 truncate text-start text-base font-extrabold" style={{ color: "var(--dark)" }}>{title}</h3>

        <div className="mb-4 flex items-center gap-1 text-sm" style={{ color: "var(--text-muted)" }}>
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{tl(p.location, "name") || t("غير محدد")}</span>
        </div>

        <div
          className="mb-4 flex items-center justify-between border-y py-2 text-sm"
          style={{ borderColor: "var(--line)", color: "var(--text-muted)" }}
        >
          <span className="flex items-center gap-1" aria-label={t("الغرف")}>
            <Bed className="h-4 w-4" aria-hidden="true" style={{ color: "var(--gold-ink)" }} />
            {p.rooms}
          </span>
          <span className="flex items-center gap-1" aria-label={t("الحمامات")}>
            <Bath className="h-4 w-4" aria-hidden="true" style={{ color: "var(--gold-ink)" }} />
            {p.bathrooms}
          </span>
          <span className="flex items-center gap-1" aria-label={t("المساحة")}>
            <Maximize className="h-4 w-4" aria-hidden="true" style={{ color: "var(--gold-ink)" }} />
            {p.area} {t("م²")}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-lg font-extrabold" style={{ color: "var(--mid)" }}>{fmtPrice(p.price)} {t("ج.م")}</span>
          {p.rent_duration && <span className="text-sm" style={{ color: "var(--text-muted)" }}>/{t(p.rent_duration)}</span>}
        </div>
      </div>
    </article>
  );
}

export default PropertyCard;
