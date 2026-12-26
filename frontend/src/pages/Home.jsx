import { useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  MapPin,
  Award,
  ShoppingBag,
  KeyRound,
  HelpCircle,
  ChevronLeft,
} from "lucide-react";

import Reveal from "../components/Reveal";
import CountUp from "../components/CountUp";
import PropertyCard from "../components/PropertyCard";
import SectionHeader from "../components/SectionHeader";
import { t } from "../i18n";

/* Hero media. The poster is the LCP image and is preloaded in index.html. */
const HERO_VIDEO = "https://assets.mixkit.co/videos/preview/mixkit-modern-apartment-interior-living-room-41011-large.mp4";
const HERO_POSTER = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=70&fm=webp";

const FEATURED_COUNT = 6;

const STATS = [
  { icon: Building2, value: 250, suffix: "+", label: t("عقار تم بيعه") },
  { icon: Users, value: 1200, suffix: "+", label: t("عميل سعيد") },
  { icon: MapPin, value: 2, suffix: "", label: t("مدينة نخدمها") },
  { icon: Award, value: 8, suffix: "+", label: t("سنوات خبرة") },
];

const SERVICES = [
  { key: "need", icon: HelpCircle, title: t("محتاج اي؟"), text: t("أخبرنا بالعقار الذي تبحث عنه وسنساعدك في الوصول إليه.") },
  { key: "rent", icon: KeyRound, title: t("إيجار"), text: t("شقق مفروشة وغير مفروشة للإيجار في أفضل المناطق.") },
  { key: "buy", icon: ShoppingBag, title: t("شراء"), text: t("ابحث عن العقار المناسب لك بأفضل الأسعار.") },
];

/* -------------------------------------------------------------------- */
/*  صفحة: الرئيسية                                                       */
/*  Section rhythm: hero (image) → light → tint → dark → light → footer */
/* -------------------------------------------------------------------- */
function Home({ properties = [], favorites, onToggleFav, onOpen }) {
  const navigate = useNavigate();

  const featured = properties.filter((p) => p.featured).slice(0, FEATURED_COUNT);
  const displayedFeatured = featured.length > 0 ? featured : properties.slice(0, FEATURED_COUNT);

  return (
    <div>
      {/* ------------------------------ Hero ------------------------------ */}
      <section aria-labelledby="hero-title" className="relative h-[72vh] min-h-[480px] w-full overflow-hidden lg:h-[78vh]">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={HERO_VIDEO}
          poster={HERO_POSTER}
          width={1600}
          height={900}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(23, 25, 28,0.55) 0%, rgba(23, 25, 28,0.85) 100%)" }}
        />

        {/* the page's single hero motion */}
        <div className="animate-heroFade relative flex h-full flex-col items-center justify-center px-4 text-center">
          <span className="eyebrow" style={{ color: "var(--gold-bright)" }}>{t("سكني")}</span>
          <h1
            id="hero-title"
            className="mb-4 max-w-3xl font-extrabold"
            style={{ fontSize: "var(--fs-display)", lineHeight: 1.2, color: "var(--cream-soft)" }}
          >
            {t("بيتك القادم يبدأ من هنا")}
          </h1>
          <p className="prose-ar mb-10 text-base sm:text-lg" style={{ color: "var(--cream)" }}>
            {t("نقدم لك أفضل فرص البيع والشراء والإيجار في دمياط ودمياط الجديدة، بثقة وخبرة تمتد لسنوات.")}
          </p>
          <div className="flex w-full max-w-sm flex-col gap-4 sm:w-auto sm:max-w-none sm:flex-row">
            <button type="button" onClick={() => navigate("/buy")} className="btn btn--primary">
              {t("تصفح شقق البيع")}
            </button>
            <button type="button" onClick={() => navigate("/need")} className="btn btn--outline">
              {t("محتاج مساعدة؟")}
            </button>
          </div>
        </div>
      </section>

      {/* ---------------------------- بالأرقام (light) ----------------------------- */}
      <section className="section section--light" aria-labelledby="stats-title">
        <Reveal className="container-x">
          <SectionHeader id="stats-title" center eyebrow={t("بالأرقام")} title={t("أرقام بتتكلم عن نفسها")} />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.label} className="card flex flex-col items-center p-6 text-center">
                  <span
                    className="mb-4 flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ backgroundColor: "rgba(15,118,110,0.14)" }}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" style={{ color: "var(--gold-ink)" }} />
                  </span>
                  <p className="text-3xl font-extrabold" style={{ color: "var(--dark)" }}>
                    <CountUp value={s.value} />{s.suffix}
                  </p>
                  <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>{s.label}</p>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      {/* --------------------------- عقارات مميزة (tint) -------------------------- */}
      {displayedFeatured.length > 0 && (
        <section className="section section--tint" aria-labelledby="featured-title">
          <Reveal className="container-x">
            <SectionHeader
              id="featured-title"
              eyebrow={t("عروض حصرية")}
              title={t("أحدث وأفضل العقارات المميزة")}
              action={
                <button type="button" onClick={() => navigate("/buy")} className="btn btn--link self-start sm:self-auto">
                  {t("تصفح كل العقارات")}
                  <ChevronLeft className="h-4 w-4 ltr:-scale-x-100" aria-hidden="true" />
                </button>
              }
            />
            <div className="snap-strip no-scrollbar -mx-4 px-4 pb-2 md:mx-0 md:px-0">
              {displayedFeatured.map((p) => (
                <PropertyCard
                  key={p.id}
                  p={p}
                  isFav={favorites ? favorites.has(p.id) : false}
                  onToggleFav={onToggleFav}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* ----------------------------- من نحن (dark) ------------------------------ */}
      <section className="section section--dark" aria-labelledby="about-title">
        <Reveal className="container-x flex flex-col items-center text-center">
          <SectionHeader id="about-title" center eyebrow={t("من نحن")} title={t("شريكك العقاري الموثوق في دمياط")} />
          <p className="prose-ar text-base sm:text-lg">
            {t("نحن شركة عقارية متخصصة في البيع والشراء والإيجار داخل دمياط")}{" "}
            {t("ودمياط الجديدة، هدفنا هو توفير تجربة احترافية وآمنة لكل عميل،")}{" "}
            {t("بداية من البحث عن العقار وحتى إتمام التعاقد، مع متابعة كاملة")}{" "}
            {t("وشفافية في جميع المراحل.")}
          </p>
        </Reveal>
      </section>

      {/* --------------------------- خدماتنا (light) -------------------------- */}
      <section className="section section--light" aria-labelledby="services-title">
        <Reveal className="container-x">
          <SectionHeader id="services-title" center eyebrow={t("خدماتنا")} title={t("إزاي نقدر نساعدك؟")} />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SERVICES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => navigate(`/${item.key}`)}
                    className="card card--interactive flex h-full w-full flex-col items-center p-6 text-center sm:p-10"
                  >
                    <span
                      className="mb-4 flex h-16 w-16 items-center justify-center rounded-full"
                      style={{ backgroundColor: "var(--gold)" }}
                      aria-hidden="true"
                    >
                      <Icon className="h-6 w-6" style={{ color: "#fff" }} />
                    </span>
                    <h3 className="mb-2 font-extrabold" style={{ fontSize: "var(--fs-h3)", color: "var(--dark)" }}>
                      {item.title}
                    </h3>
                    <p className="text-base" style={{ color: "var(--text-muted)", lineHeight: "var(--lh-body)" }}>
                      {item.text}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}

export default Home;
