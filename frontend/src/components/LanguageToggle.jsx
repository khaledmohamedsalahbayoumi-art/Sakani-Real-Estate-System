import { Languages } from "lucide-react";
import { isEn, setLang, t } from "../i18n";

/**
 * Switches between Arabic and English. Shows the language you'd switch TO,
 * written in that language, so it is readable to someone who can't read the
 * current one.
 * @param {{ className?: string, style?: React.CSSProperties }} props
 */
function LanguageToggle({ className = "", style }) {
  const next = isEn ? "ar" : "en";
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      className={`inline-flex items-center gap-1.5 font-bold transition-transform hover:scale-105 active:scale-95 ${className}`}
      style={style}
      title={t("تغيير اللغة")}
      aria-label={t("تغيير اللغة")}
      lang={next}
    >
      <Languages className="w-4 h-4 shrink-0" />
      <span>{isEn ? "العربية" : "English"}</span>
    </button>
  );
}

export default LanguageToggle;
