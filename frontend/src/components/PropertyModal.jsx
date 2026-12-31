import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  BedDouble,
  Bath,
  Layers,
  Sun,
  Sparkles,
  Tag,
} from "lucide-react";

import { COFFEE } from "../constants/constants";

import { SAMPLE_IMG, fmtPrice, optimizeImage } from "../utils/helpers";
import { t, tl } from "../i18n";


/* -------------------------------------------------------------------- */
/*  مكون: نافذة تفاصيل العقار (Lightbox)                                 */
/* -------------------------------------------------------------------- */
function PropertyModal({
  property,
  isFav,
  onToggleFav,
  onClose,
  onReserve,
}) {
  const [imgIndex, setImgIndex] = useState(0);
  if (!property) return null;
  const images =
    property.images && property.images.length
      ? property.images.map((img) => optimizeImage(img.image_url, 900))
      : [SAMPLE_IMG(property.id)];
  const next = (e) => { e.stopPropagation(); setImgIndex((i) => (i + 1) % images.length); };
  const prev = (e) => { e.stopPropagation(); setImgIndex((i) => (i - 1 + images.length) % images.length); };

  const isAvailable = property.status === "available";

  const stats = [
    { icon: BedDouble, label: t("الغرف"), value: property.rooms },
    { icon: Bath, label: t("الحمامات"), value: property.bathrooms },
    { icon: Layers, label: t("الدور"), value: property.floor },
    { icon: Sun, label: t("البلكونات"), value: property.balconies },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-modalBackdropIn"
      style={{ backgroundColor: "rgba(23,25,28,0.72)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="animate-modalIn bg-white rounded-3xl overflow-hidden max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* الصورة */}
        <div className="relative h-64 sm:h-96 w-full overflow-hidden group shrink-0">
          <img key={imgIndex} src={images[imgIndex]} alt={tl(property, "title")} className="w-full h-full object-cover animate-fadePop" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <button aria-label={t("إغلاق")} onClick={onClose} className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center hover:rotate-90 transition-transform duration-300">
            <X className="w-5 h-5" style={{ color: COFFEE.dark }} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFav && onToggleFav(property.id); }}
            className="absolute top-3 start-3 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center hover:scale-110 transition-transform"
          >
            <Heart className="w-4 h-4" fill={isFav ? "#e0435c" : "none"} style={{ color: isFav ? "#e0435c" : COFFEE.mid }} />
          </button>
          {images.length > 1 && (
            <>
              <button aria-label={t("الصورة السابقة")} onClick={prev} className="absolute top-1/2 -translate-y-1/2 start-3 w-9 h-9 rounded-full bg-white/80 flex items-center justify-center hover:scale-110 transition-transform">
                <ChevronRight className="ltr:-scale-x-100 w-5 h-5" style={{ color: COFFEE.dark }} />
              </button>
              <button aria-label={t("الصورة التالية")} onClick={next} className="absolute top-1/2 -translate-y-1/2 end-3 w-9 h-9 rounded-full bg-white/80 flex items-center justify-center hover:scale-110 transition-transform">
                <ChevronLeft className="ltr:-scale-x-100 w-5 h-5" style={{ color: COFFEE.dark }} />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); setImgIndex(i); }}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{ width: i === imgIndex ? "20px" : "6px", backgroundColor: i === imgIndex ? COFFEE.gold : "rgba(255,255,255,0.7)" }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* المحتوى */}
        <div className="p-6 sm:p-8">

          {/* العنوان + الموقع + الحالة */}
          <div className="flex items-start justify-between gap-3 mb-2 animate-heroFade">
            <h2 dir="auto" className="text-start text-2xl sm:text-3xl font-extrabold leading-snug" style={{ color: COFFEE.dark }}>
              {tl(property, "title")}
            </h2>

            {property.status && (
              <span
                className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-full whitespace-nowrap"
                style={
                  isAvailable
                    ? { backgroundColor: "#DCFCE7", color: "#16A34A" }
                    : { backgroundColor: "#FEE2E2", color: "#DC2626" }
                }
              >
                {isAvailable ? t("متاح") : property.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-zinc-500 text-sm mb-6 animate-heroFade-1">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>
              {tl(property.location, "name")}
              {property.area && ` · ${property.area} ${t("م²")}`}
              {property.code && <> · <bdi>{property.code}</bdi></>}
            </span>
          </div>

          {/* الوصف */}
          {tl(property, "description") && (
            <p dir="auto" className="text-start text-zinc-600 text-[15px] leading-8 mb-6 pb-6 border-b" style={{ borderColor: "#E4E4E7" }}>
              {tl(property, "description")}
            </p>
          )}

          {/* تاجات: نوع العقار / القسم / التشطيب */}
          {(tl(property.property_type, "name") || tl(property.category, "name") || property.finishing) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {tl(property.property_type, "name") && (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full bg-zinc-100 text-zinc-700">
                  <Tag className="w-4 h-4" style={{ color: COFFEE.gold }} />
                  {tl(property.property_type, "name")}
                </span>
              )}
              {tl(property.category, "name") && (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full bg-zinc-100 text-zinc-700">
                  <Tag className="w-4 h-4" style={{ color: COFFEE.gold }} />
                  {tl(property.category, "name")}
                </span>
              )}
              {property.finishing && (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full bg-zinc-100 text-zinc-700">
                  <Sparkles className="w-4 h-4" style={{ color: COFFEE.gold }} />
                  {property.finishing}
                </span>
              )}
            </div>
          )}

          {/* الإحصائيات */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
            {stats.map(({ icon: Icon, label, value }, i) => (
              <div
                key={i}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl py-5 px-2 bg-zinc-50 border border-zinc-100 text-center"
              >
                <Icon className="w-6 h-6" style={{ color: COFFEE.gold }} />
                <p className="font-extrabold text-2xl leading-none" style={{ color: COFFEE.dark }}>
                  {value ?? "—"}
                </p>
                <p className="text-sm text-zinc-500 font-medium">{label}</p>
              </div>
            ))}
          </div>

          {/* المميزات */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="mb-7">
              <h3
                className="text-lg font-bold mb-3"
                style={{ color: COFFEE.dark }}
              >
                {t("المميزات")}
              </h3>

              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity) => (
                  <span
                    key={amenity.id}
                    className="px-4 py-2.5 rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: COFFEE.cream,
                      color: COFFEE.dark,
                    }}
                  >
                    ✓ {tl(amenity, "name")}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* فيديو العقار */}
          {property.video_url && (
            <div className="mb-7 pt-6 border-t" style={{ borderColor: "#E4E4E7" }}>
              <h3
                className="text-lg font-bold mb-3"
                style={{ color: COFFEE.dark }}
              >
                {t("فيديو العقار")}
              </h3>

              <video
                controls
                className="w-full rounded-2xl shadow-lg"
              >
                <source src={property.video_url} type="video/mp4" />
                {t("المتصفح لا يدعم تشغيل الفيديو.")}
              </video>
            </div>
          )}

          {/* السعر + زر الحجز */}
          <div className="flex items-center justify-between flex-wrap gap-4 pt-6 border-t animate-heroFade-3" style={{ borderColor: "#E4E4E7" }}>
            <div>
              <p className="text-sm text-zinc-500 mb-1">
                {property.category?.slug === "rent" ? t("الإيجار الشهري") : t("السعر")}
              </p>
              <span className="font-extrabold text-3xl sm:text-4xl" style={{ color: "var(--gold-ink)" }}>
                {fmtPrice(property.price)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/property/${property.id}`}
                onClick={onClose}
                className="btn btn--secondary"
              >
                {t("صفحة العقار الكاملة")}
              </Link>
              <button
                onClick={onReserve}
                className="btn btn--primary"
              >
                {t("احجز الآن")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export default PropertyModal;