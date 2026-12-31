import { useState, useEffect } from "react";
import {
  Building2,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toWhatsAppNumber, safeHttpsUrl } from "../utils/helpers";
import {
  FaFacebookF,
  FaInstagram,
  FaTelegram,
  FaWhatsapp,
} from "react-icons/fa6";

import { COFFEE } from "../constants/constants";
import { getSiteSettings } from "../services/settingsService";
import { t, tl } from "../i18n";

/* -------------------------------------------------------------------- */
/*  Footer                                                               */
/* -------------------------------------------------------------------- */
function Footer() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState({
    site_name: t("سكني"),
    phone: "01067725976",
    whatsapp: "201001234567",
    email: "sakani.eg23@gmail.com",
    address: t("دمياط الجديدة، مصر"),
    about: t("شريكك العقاري الموثوق في دمياط ودمياط الجديدة، نقدم خدمات البيع والشراء والإيجار بثقة وخبرة تمتد لسنوات."),
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
  });

  useEffect(() => {
    getSiteSettings()
      .then((data) => {
        if (data) {
          setSettings((prev) => ({
            ...prev,
            ...data,
          }));
        }
      })
      .catch((err) => console.error(t("فشل تحميل إعدادات الفوتر:"), err));

    const handleSettingsUpdated = (e) => {
      if (e.detail) {
        setSettings((prev) => ({
          ...prev,
          ...e.detail,
        }));
      }
    };

    window.addEventListener("sakani:settings-updated", handleSettingsUpdated);
    return () => {
      window.removeEventListener("sakani:settings-updated", handleSettingsUpdated);
    };
  }, []);

  const quickLinks = [
    { label: t("الرئيسية"), path: "/" },
    { label: t("شراء"), path: "/buy" },
    { label: t("إيجار"), path: "/rent" },
    { label: t("محتاج اي؟"), path: "/need" },
    { label: t("اعرض عقارك"), path: "/list-property" },
  ];

  const cleanWhatsapp = toWhatsAppNumber(settings.whatsapp || "201001234567");

  const socialLinks = [
    {
      icon: FaWhatsapp,
      href: `https://wa.me/${cleanWhatsapp}`,
      label: t("واتساب"),
    },
    {
      icon: FaInstagram,
      href: safeHttpsUrl(settings.instagram, "https://instagram.com"),
      label: t("إنستجرام"),
    },
    {
      icon: FaFacebookF,
      href: safeHttpsUrl(settings.facebook, "https://facebook.com"),
      label: t("فيسبوك"),
    },
    {
      icon: FaTelegram,
      href: "https://t.me/sakani264",
      label: t("تليجرام"),
    },
  ];

  return (
    <footer
      className="pt-2"
      style={{ backgroundColor: COFFEE.darkest }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-6 items-start">
          {/* العلامة والوصف */}
          <div className="sm:col-span-2 lg:col-span-2 sm:ps-4">
            <div className="flex items-center gap-2 mb-2 sm:mb-4">
              <div
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: COFFEE.gold }}
              >
                <Building2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" style={{ color: COFFEE.onAccent }} />
              </div>
              <span className="text-xl sm:text-2xl font-extrabold" style={{ color: COFFEE.creamSoft }}>
                {tl(settings, "site_name") || t("سكني")}
              </span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed max-w-md font-medium" style={{ color: COFFEE.cream }}>
              {tl(settings, "about") ||
                t("شريكك العقاري الموثوق في دمياط ودمياط الجديدة، نقدم خدمات البيع والشراء والإيجار بثقة وخبرة تمتد لسنوات.")}
            </p>
          </div>

          {/* روابط سريعة */}
          <div>
            <h3
              className="text-xs sm:text-sm font-bold mb-2 sm:mb-4 tracking-[0.12em]"
              style={{ color: COFFEE.goldLight }}
            >
              {t("روابط سريعة")}
            </h3>
            <ul className="space-y-2 sm:space-y-2">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    className="text-sm sm:text-base hover:underline transition-colors"
                    style={{ color: COFFEE.cream }}
                    onMouseEnter={(e) => (e.target.style.color = COFFEE.goldLight)}
                    onMouseLeave={(e) => (e.target.style.color = COFFEE.cream)}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* بيانات التواصل */}
          <div>
            <h3
              className="text-xs sm:text-sm font-bold mb-2 sm:mb-4 tracking-[0.12em]"
              style={{ color: COFFEE.goldLight }}
            >
              {t("تواصل معنا")}
            </h3>
            <ul className="space-y-2 sm:space-y-4">
              {settings.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 shrink-0" style={{ color: COFFEE.goldLight }} />
                  <a
                    href={`tel:${settings.phone}`}
                    className="text-sm sm:text-base hover:underline transition"
                    style={{ color: COFFEE.cream }}
                    dir="ltr"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}

              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 shrink-0" style={{ color: COFFEE.goldLight }} />
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm sm:text-base break-all hover:underline transition"
                    style={{ color: COFFEE.cream }}
                    dir="ltr"
                  >
                    {settings.email}
                  </a>
                </li>
              )}

              {tl(settings, "address") &&
                tl(settings, "address")
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((branch, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <MapPin
                        className="w-4 h-4 shrink-0 mt-1"
                        style={{ color: COFFEE.goldLight }}
                      />
                      <span
                        className="text-sm sm:text-base leading-relaxed"
                        style={{ color: COFFEE.cream }}
                      >
                        {branch}
                      </span>
                    </li>
                  ))}

            </ul>
          </div>

          {/* السوشيال ميديا */}
          <div>
            <h3
              className="text-xs sm:text-sm font-bold mb-2 sm:mb-4 tracking-[0.12em]"
              style={{ color: COFFEE.goldLight }}
            >
              {t("تابعنا")}
            </h3>
            <div className="flex flex-nowrap gap-2">
              {socialLinks.map((s, i) => {
                const Icon = s.icon;
                return (
                  <a
                    key={i}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-full flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
                    style={{ backgroundColor: "rgba(15,118,110,0.15)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = COFFEE.gold)}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "rgba(15,118,110,0.15)")
                    }
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color: COFFEE.goldLight }} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* شريط سفلي */}
      <div style={{ borderTop: "1px solid rgba(244,244,245,0.12)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 sm:py-2 sm:min-h-12 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs sm:text-sm" style={{ color: COFFEE.cream }}>
            © {new Date().getFullYear()} {tl(settings, "site_name") || t("سكني")}. {t("جميع الحقوق محفوظة.")}
          </p>
          <p className="text-xs sm:text-sm" style={{ color: COFFEE.cream }}>
            {t("صنع بكل حب في دمياط")}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;