import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import {
  Home as HomeIcon,
  Tag,
  ShoppingBag,
  KeyRound,
  HelpCircle,
  Phone,
  Heart,
  Building2,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { COFFEE } from "../constants/constants";
import { t } from "../i18n";
import LanguageToggle from "./LanguageToggle";

/* -------------------------------------------------------------------- */
/*  مكون: بار التنقل                                                     */
/* -------------------------------------------------------------------- */
function Navbar({ favoritesCount = 0, onOpenFavorites }) {
  const [scrolled, setScrolled] = useState(false);
  const [pulseHeart, setPulseHeart] = useState(false);
  const navigate = useNavigate();
const location = useLocation();

const page =
  location.pathname === "/"
    ? "home"
    : location.pathname.replace("/", "");
  const prevFav = useRef(favoritesCount);
  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (favoritesCount > prevFav.current) {
      setPulseHeart(true);
      const timer = setTimeout(() => setPulseHeart(false), 500);
      return () => clearTimeout(timer);
    }
    prevFav.current = favoritesCount;
  }, [favoritesCount]);

  const items = [
 {
  key: "home",
  path: "/",
  label: t("الرئيسية"),
  icon: HomeIcon,
},
{
  key: "need",
  path: "/need",
  label: t("محتاج اي؟"),
  icon: HelpCircle,
},
{
  key: "rent",
  path: "/rent",
  label: t("إيجار"),
  icon: KeyRound,
},
{
  key: "buy",
  path: "/buy",
  label: t("شراء"),
  icon: ShoppingBag,
},

{
  key: "contact",
  path: "/contact",
  label: t("تواصل معنا"),
  icon: Phone,
},
];
  const navRef = useRef(null);
  const btnRefs = useRef({});
  const [pill, setPill] = useState({ left: 0, width: 0, top: 0, height: 0, ready: false });

  const measurePill = () => {
    const activeBtn = btnRefs.current[page];
    const nav = navRef.current;
    if (activeBtn && nav) {
      const navBox = nav.getBoundingClientRect();
      const btnBox = activeBtn.getBoundingClientRect();
      setPill({
        left: btnBox.left - navBox.left,
        width: btnBox.width,
        top: btnBox.top - navBox.top,
        height: btnBox.height,
        ready: true,
      });
    }
  };

  useLayoutEffect(() => {
    measurePill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, scrolled]);

  useEffect(() => {
    window.addEventListener("resize", measurePill);
    return () => window.removeEventListener("resize", measurePill);
  }, []);

  const mobileRefs = useRef({});
  useEffect(() => {
    const el = mobileRefs.current[page];
    if (el) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [page]);

  return (
    <header
      className={`w-full sticky top-0 z-50 transition-all duration-300 ${scrolled ? "shadow-xl backdrop-blur-md" : "shadow-md"}`}
      style={{ backgroundColor: scrolled ? `${COFFEE.darkest}f2` : COFFEE.darkest }}
    >
      <div className="relative h-[2px] w-full overflow-hidden">
        <div
          className="absolute inset-0 animate-shimmerLine"
          style={{
            background: `linear-gradient(90deg, transparent, ${COFFEE.gold}, transparent)`,
            width: "40%",
          }}
        />
      </div>

      <div
        className="max-w-7xl mx-auto px-6 sm:px-10 flex items-center justify-between transition-all duration-300 gap-6"
        style={{ height: scrolled ? "68px" : "84px" }}
      >
        {/* اللوجو */}
        <button onClick={() => navigate("/")} className="flex items-center gap-3 shrink-0 group">
          <div
            className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center group-hover:rotate-[20deg] transition-transform duration-300 animate-float"
            style={{ backgroundColor: COFFEE.gold }}
          >
            <span className="absolute inset-0 rounded-full animate-haloPulse" />
            <Building2 className="w-5 h-5 sm:w-[22px] sm:h-[22px] relative z-10" style={{ color: COFFEE.onAccent }} />
          </div>
          <span
            className="text-lg sm:text-2xl font-bold tracking-wide transition-all duration-300 group-hover:tracking-wider"
            style={{ color: COFFEE.cream }}
          >
            {t("سكني")}
          </span>
        </button>

        {/* روابط سطح المكتب */}
       <nav ref={navRef} className="hidden xl:flex items-center gap-4 2xl:gap-6 relative flex-1 justify-center">
          <div
            className="absolute rounded-full transition-all duration-500 ease-[cubic-bezier(.65,.05,.36,1)]"
            style={{
              left: pill.left,
              top: pill.top,
              width: pill.width,
              height: pill.height,
              backgroundColor: COFFEE.gold,
              opacity: pill.ready ? 1 : 0,
              boxShadow: `0 2px 12px ${COFFEE.gold}66`,
            }}
          />
          {items.map((it) => {
            const Icon = it.icon;
            const active = page === it.key;
            return (
              <button
                key={it.key}
                ref={(el) => (btnRefs.current[it.key] = el)}
                onClick={() => navigate(it.path)}
                className="relative z-10 flex items-center gap-2 px-6 lg:px-7 py-3 rounded-full text-base lg:text-lg font-semibold transition-all duration-300 hover:scale-105 group/item whitespace-nowrap"
                style={{ color: active ? COFFEE.onAccent : COFFEE.cream }}
              >
                <Icon
                 className={`w-5 h-5 transition-transform duration-300 ${active ? "scale-110" : "group-hover/item:-translate-y-0.5"}`}
                />
                {it.label}
                {!active && (
                  <span
                    className="absolute bottom-1 right-1/2 translate-x-1/2 h-[2px] w-0 group-hover/item:w-[60%] transition-all duration-300 rounded-full"
                    style={{ backgroundColor: COFFEE.gold }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* اللغة + المفضلة */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <LanguageToggle
            className="h-10 sm:h-11 px-3 sm:px-4 rounded-full border-2 text-sm"
            style={{ borderColor: COFFEE.goldLight, color: COFFEE.goldLight }}
          />
          <button
            onClick={onOpenFavorites}
            className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 hover:scale-110 active:scale-95 transition-transform"
            style={{ borderColor: COFFEE.gold }}
            title={t("المفضلة")}
            aria-label={t("المفضلة")}
          >
            <Heart
              className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 ${pulseHeart ? "scale-125" : ""}`}
              style={{ color: COFFEE.goldLight, fill: favoritesCount > 0 ? COFFEE.goldLight : "transparent" }}
            />
            {favoritesCount > 0 && (
              <span
                key={favoritesCount}
                className="animate-fadePop absolute -top-1.5 -end-1.5 min-w-[19px] h-[19px] px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center"
                style={{ backgroundColor: COFFEE.gold, color: COFFEE.onAccent }}
              >
                {favoritesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* موبايل */}
      <nav aria-label={t("القائمة الرئيسية")} className="xl:hidden flex overflow-x-auto snap-x snap-mandatory scroll-px-4 gap-2 px-4 pb-4 scrollbar-hide">
        {items.map((it) => {
          const Icon = it.icon;
          const active = page === it.key;
          return (
            <button
              key={it.key}
              ref={(el) => (mobileRefs.current[it.key] = el)}
              onClick={() => navigate(it.path)}
              aria-current={active ? "page" : undefined}
              className="snap-start flex shrink-0 items-center gap-2 min-h-[40px] px-4 rounded-full text-sm font-bold whitespace-nowrap"
              style={{
                backgroundColor: active ? COFFEE.gold : "transparent",
                color: active ? COFFEE.onAccent : COFFEE.cream,
                border: `1px solid ${COFFEE.gold}`,
              }}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {it.label}
            </button>
          );
        })}
      </nav>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </header>
  );
}

export default Navbar;