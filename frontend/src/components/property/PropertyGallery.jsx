import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { optimizeImage } from "../../utils/helpers";
import { dir, t } from "../../i18n";

/**
 * Main image with arrows, thumbnails and keyboard (← →) navigation.
 * Give it a `key` per property so the index resets when the property changes.
 * @param {{ images: string[], title: string, badge?: import("react").ReactNode }} props
 */
function PropertyGallery({ images, title, badge }) {
  const [index, setIndex] = useState(0);
  const count = images.length;

  const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (count < 2) return undefined;
    // The arrow pointing in the reading direction goes forward
    // (left in Arabic/RTL, right in English/LTR).
    const forwardKey = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const backKey = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    const onKey = (e) => {
      if (e.key === forwardKey) go(1);
      if (e.key === backKey) go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, go]);

  if (count === 0) {
    return (
      <div className="aspect-[16/10] rounded-3xl bg-zinc-100 flex flex-col items-center justify-center text-zinc-500 gap-2">
        <Images className="w-10 h-10" />
        {t("لا توجد صور لهذا العقار")}
      </div>
    );
  }

  const arrow = "absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 shadow flex items-center justify-center transition hover:scale-110 focus-visible:outline-2";

  return (
    <div>
      <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-zinc-100 group">
        <img key={index} src={optimizeImage(images[index], 960)} alt={`${title} - ${t("صورة")} ${index + 1}`} className="w-full h-full object-cover animate-fadePop" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        {badge && <div className="absolute top-4 start-4">{badge}</div>}

        {count > 1 && (
          <>
            <button onClick={() => go(-1)} className={`${arrow} start-4`} aria-label={t("الصورة السابقة")}>
              <ChevronRight className="ltr:-scale-x-100 w-5 h-5" style={{ color: COFFEE.dark }} />
            </button>
            <button onClick={() => go(1)} className={`${arrow} end-4`} aria-label={t("الصورة التالية")}>
              <ChevronLeft className="ltr:-scale-x-100 w-5 h-5" style={{ color: COFFEE.dark }} />
            </button>
            <span className="absolute bottom-4 end-4 px-3 py-1 rounded-full text-xs font-bold text-white bg-black/55">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setIndex(i)}
              aria-label={`${t("عرض الصورة")} ${i + 1}`}
              className="shrink-0 w-20 h-16 sm:w-24 sm:h-[72px] rounded-xl overflow-hidden border-2 transition"
              style={{ borderColor: i === index ? COFFEE.gold : "transparent", opacity: i === index ? 1 : 0.65 }}
            >
              <img src={optimizeImage(src, 96)} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default PropertyGallery;
