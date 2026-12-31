import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight, BedDouble, Bath, Maximize, Layers, Sun, MapPin, Eye, Heart, Share2,
  MessageCircle, CalendarCheck, Sparkles, Sofa, Clock, Home as HomeIcon, Scale, Hash,
} from "lucide-react";
import { COFFEE } from "../constants/constants";
import { FINISHING_LABELS, FURNISHING_LABELS, STATUS_LABELS } from "../constants/propertyOptions";
import { fmtPrice, optimizeImage, toWhatsAppNumber } from "../utils/helpers";
import { getProperty, recordPropertyView, searchProperties } from "../services/propertyService";
import { getSiteSettings } from "../services/settingsService";
import PropertyGallery from "../components/property/PropertyGallery";
import PropertyCard from "../components/PropertyCard";
import SectionHeader from "../components/SectionHeader";
import PropertyMap from "../components/property/PropertyMap";
import ReservationModal from "../components/ReservationModal";
import InstallmentCalculator from "../components/property/InstallmentCalculator";
import { useCompare } from "../hooks/useCompare";
import useSeo from "../hooks/useSeo";
import { locale, t, tl } from "../i18n";

const DEFAULT_WHATSAPP = "201001234567";

/** Count a view once per browser session per property. */
function countViewOnce(id) {
  const key = `sakani:viewed:${id}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  recordPropertyView(id).catch(() => sessionStorage.removeItem(key));
}

function Fact({ icon: Icon, label, value }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-zinc-50 border border-zinc-100 px-4 py-3.5">
      <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: COFFEE.cream }}>
        <Icon className="w-5 h-5" style={{ color: COFFEE.gold }} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-zinc-500 font-semibold">{label}</p>
        <p className="font-extrabold truncate" style={{ color: COFFEE.dark }}>{value}</p>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="pt-8 mt-8 border-t" style={{ borderColor: "#E9EBEE" }}>
      <h2 className="text-xl font-extrabold mb-4" style={{ color: COFFEE.dark }}>{title}</h2>
      {children}
    </section>
  );
}

function DetailsSkeleton() {
  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-8 animate-pulse" aria-hidden="true">
      <div>
        <div className="aspect-[16/10] rounded-3xl bg-zinc-200/70" />
        <div className="h-8 w-2/3 rounded bg-zinc-200 mt-8" />
        <div className="h-4 w-1/3 rounded bg-zinc-100 mt-3" />
      </div>
      <div className="h-72 rounded-3xl bg-zinc-100" />
    </div>
  );
}

/**
 * Full, shareable page for one property: /property/:id
 * @param {{ favorites: Set<number>, onToggleFav: (id:number)=>void }} props
 */
function PropertyDetails({ favorites, onToggleFav }) {
  const { id } = useParams();
  const navigate = useNavigate();
  // Each response is stored with the id it belongs to; a different id means "loading".
  const [loaded, setLoaded] = useState({ id: null, status: "loading", property: null });
  const [similarFor, setSimilarFor] = useState({ id: null, list: [] });
  const [whatsapp, setWhatsapp] = useState(DEFAULT_WHATSAPP);
  const [reserveOpen, setReserveOpen] = useState(false);
  const compare = useCompare();

  const status = loaded.id === id ? loaded.status : "loading"; // loading | ready | notfound | error
  const property = loaded.id === id ? loaded.property : null;
  const similar = property && similarFor.id === property.id ? similarFor.list : [];

  useEffect(() => {
    let cancelled = false;
    window.scrollTo({ top: 0 });

    getProperty(id)
      .then((data) => {
        if (cancelled) return;
        setLoaded({ id, status: "ready", property: data });
        countViewOnce(data.id);
      })
      .catch((err) => {
        if (!cancelled) setLoaded({ id, status: err.response?.status === 404 ? "notfound" : "error", property: null });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Similar: same category, same area first; fall back to the whole category.
  useEffect(() => {
    if (!property) return undefined;
    let cancelled = false;
    const base = { category: property.category?.slug || property.category_id, exclude: property.id, per_page: 4 };
    searchProperties({ ...base, location_id: property.location_id })
      .then((res) => (res.data.length ? res : searchProperties(base)))
      .then((res) => !cancelled && setSimilarFor({ id: property.id, list: res.data }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [property]);

  useEffect(() => {
    getSiteSettings()
      .then((s) => {
        const num = toWhatsAppNumber(s?.whatsapp);
        if (num) setWhatsapp(num);
      })
      .catch(() => {});
  }, []);

  const images = useMemo(() => (property?.images || []).map((img) => img.image_url).filter(Boolean), [property]);

  const seoDescription = property ? (tl(property, "description") || "").replace(/\s+/g, " ").slice(0, 160) : undefined;
  const seoImage = images[0] ? optimizeImage(images[0], 600) : undefined;
  const jsonLd = useMemo(() => {
    if (!property) return null;
    return {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: tl(property, "title"),
      description: seoDescription,
      url: window.location.origin + window.location.pathname,
      ...(seoImage ? { image: seoImage } : {}),
      offers: {
        "@type": "Offer",
        price: property.price,
        priceCurrency: "EGP",
        availability: property.status === "available" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      },
    };
  }, [property, seoDescription, seoImage]);
  useSeo({ title: property ? tl(property, "title") : undefined, description: seoDescription, image: seoImage, jsonLd });

  if (status === "loading") {
    return (
      <div className="page">
        <div className="max-w-7xl mx-auto"><DetailsSkeleton /></div>
      </div>
    );
  }

  if (status !== "ready") {
    return (
      <div className="page text-center">
        <h1 className="text-3xl font-extrabold mb-3" style={{ color: COFFEE.dark }}>
          {status === "notfound" ? t("العقار ده مش موجود") : t("حصلت مشكلة في تحميل العقار")}
        </h1>
        <p className="text-zinc-500 mb-8">{status === "notfound" ? t("ممكن يكون اتباع أو اتشال من الموقع.") : t("جرّب تعمل تحديث للصفحة.")}</p>
        <Link to="/buy" className="btn btn--primary">
          {t("تصفح العقارات")}
        </Link>
      </div>
    );
  }

  const isRent = property.category?.slug === "rent";
  const isFav = favorites?.has(property.id);
  const statusInfo = STATUS_LABELS[property.status] || STATUS_LABELS.available;
  const isAvailable = property.status === "available";
  const pageUrl = window.location.href;
  const waText = encodeURIComponent(`${t("السلام عليكم، مهتم بالعقار ده:")} ${tl(property, "title")} (${property.code})\n${pageUrl}`);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: tl(property, "title"), url: pageUrl });
      } else {
        await navigator.clipboard.writeText(pageUrl);
        toast.success(t("تم نسخ لينك العقار"));
      }
    } catch (err) {
      if (err?.name !== "AbortError") toast.error(t("مقدرناش ننسخ اللينك"));
    }
  };

  const listPath = isRent ? "/rent" : "/buy";

  return (
    <div className="page">
      <div className="max-w-7xl mx-auto">
        {/* مسار التنقل */}
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-5" aria-label={t("مسار التنقل")}>
          <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(listPath))} className="inline-flex items-center gap-1 font-bold hover:underline" style={{ color: COFFEE.dark }}>
            <ArrowRight className="ltr:-scale-x-100 w-4 h-4" />
            {t("رجوع")}
          </button>
          <span>/</span>
          <Link to={listPath} className="hover:underline">{isRent ? t("إيجار") : t("شراء")}</Link>
          {tl(property.location, "name") && (
            <>
              <span>/</span>
              <span className="truncate">{tl(property.location, "name")}</span>
            </>
          )}
        </nav>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
          {/* العمود الرئيسي */}
          <div className="min-w-0">
            <PropertyGallery
              key={property.id}
              images={images}
              title={tl(property, "title")}
              badge={
                <span className="px-3 py-1.5 rounded-full text-xs font-bold" style={{ backgroundColor: statusInfo.bg, color: statusInfo.color }}>
                  {statusInfo.text}
                </span>
              }
            />

            <div className="mt-7">
              <h1 dir="auto" className="text-2xl sm:text-4xl font-extrabold leading-snug text-start" style={{ color: COFFEE.dark }}>{tl(property, "title")}</h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-zinc-500 text-sm font-semibold">
                {tl(property.location, "name") && (
                  <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" />{tl(property.location, "name")}</span>
                )}
                {tl(property.property_type, "name") && (
                  <span className="inline-flex items-center gap-1.5"><HomeIcon className="w-4 h-4" />{tl(property.property_type, "name")}</span>
                )}
                <span className="inline-flex items-center gap-1.5" dir="ltr"><Hash className="w-4 h-4" />{property.code}</span>
                <span className="inline-flex items-center gap-1.5"><Eye className="w-4 h-4" />{new Intl.NumberFormat(locale).format(property.views || 0)} {t("مشاهدة")}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-7">
              <Fact icon={Maximize} label={t("المساحة")} value={property.area ? `${property.area} ${t("م²")}` : null} />
              <Fact icon={BedDouble} label={t("الغرف")} value={property.rooms} />
              <Fact icon={Bath} label={t("الحمامات")} value={property.bathrooms} />
              <Fact icon={Layers} label={t("الدور")} value={property.floor} />
              <Fact icon={Sun} label={t("البلكونات")} value={property.balconies} />
              <Fact icon={Sparkles} label={t("التشطيب")} value={FINISHING_LABELS[property.finishing]} />
              <Fact icon={Sofa} label={t("الفرش")} value={FURNISHING_LABELS[property.furnishing]} />
              {isRent && <Fact icon={Clock} label={t("مدة الإيجار")} value={property.rent_duration && t(property.rent_duration)} />}
            </div>

            {tl(property, "description") && (
              <Section title={t("عن العقار")}>
                <p dir="auto" className="text-zinc-600 leading-8 whitespace-pre-line text-start">{tl(property, "description")}</p>
              </Section>
            )}

            {property.amenities?.length > 0 && (
              <Section title={t("المميزات")}>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <span key={a.id} className="px-4 py-2.5 rounded-full text-sm font-semibold" style={{ backgroundColor: COFFEE.cream, color: COFFEE.dark }}>
                      ✓ {tl(a, "name")}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {!isRent && isAvailable && (
              <Section title={t("احسب القسط")}>
                <InstallmentCalculator key={property.id} price={property.price} />
              </Section>
            )}

            <Section title={t("الموقع على الخريطة")}>
              <PropertyMap property={property} />
            </Section>

            {property.video_url && (
              <Section title={t("فيديو العقار")}>
                <video controls preload="metadata" className="w-full rounded-2xl shadow-lg bg-black">
                  <source src={property.video_url} type="video/mp4" />
                  {t("المتصفح لا يدعم تشغيل الفيديو.")}
                </video>
              </Section>
            )}
          </div>

          {/* كارت السعر والتواصل */}
          <aside className="lg:sticky lg:top-24 rounded-3xl border shadow-lg p-6 bg-white" style={{ borderColor: "#E9EBEE" }}>
            <p className="text-sm text-zinc-500 font-semibold">{isRent ? t("الإيجار") : t("السعر")}</p>
            <p className="text-3xl sm:text-4xl font-extrabold mt-1" style={{ color: "var(--gold-ink)" }}>
              {fmtPrice(property.price)}
              {isRent && <span className="text-base text-zinc-500 font-bold"> / {t(property.rent_duration || "شهري")}</span>}
            </p>
            {property.area > 0 && !isRent && (
              <p className="text-sm text-zinc-500 mt-1">≈ {new Intl.NumberFormat(locale).format(Math.round(property.price / property.area))} {t("ج.م للمتر")}</p>
            )}

            <div className="flex flex-col gap-3 mt-6">
              <button
                onClick={() => setReserveOpen(true)}
                disabled={!isAvailable}
                className="btn btn--primary btn--block"
              >
                <CalendarCheck className="w-5 h-5" />
                {isAvailable ? t("احجز معاينة") : statusInfo.text}
              </button>
              <a
                href={`https://wa.me/${whatsapp}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--whatsapp btn--block"
              >
                <MessageCircle className="w-5 h-5" />
                {t("اسأل على واتساب")}
              </a>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => onToggleFav?.(property.id)}
                  className="btn btn--secondary"
                  aria-pressed={isFav}
                >
                  <Heart className="w-4 h-4" fill={isFav ? "#e0435c" : "none"} style={{ color: isFav ? "#e0435c" : COFFEE.mid }} />
                  {isFav ? t("في المفضلة") : t("حفظ")}
                </button>
                <button
                  onClick={share}
                  className="btn btn--secondary"
                >
                  <Share2 className="w-4 h-4" />
                  {t("مشاركة")}
                </button>
                <button
                  onClick={() => compare.toggle(property.id)}
                  className="btn btn--secondary col-span-2"
                  aria-pressed={compare.ids.includes(property.id)}
                >
                  <Scale className="w-4 h-4" />
                  {compare.ids.includes(property.id) ? t("شيل من المقارنة") : t("ضيف للمقارنة")}
                </button>
              </div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-24" aria-labelledby="similar-title">
            <SectionHeader id="similar-title" eyebrow={t("ممكن يعجبك كمان")} title={t("عقارات مشابهة")} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similar.map((p, i) => (
                <PropertyCard key={p.id} p={p} index={i} isFav={favorites?.has(p.id)} onToggleFav={onToggleFav} onOpen={() => navigate(`/property/${p.id}`)} />
              ))}
            </div>
          </section>
        )}
      </div>

      <ReservationModal open={reserveOpen} property={property} onClose={() => setReserveOpen(false)} />
    </div>
  );
}

export default PropertyDetails;
