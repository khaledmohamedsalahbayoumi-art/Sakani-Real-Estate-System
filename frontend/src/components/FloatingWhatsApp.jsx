
import React, { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { getSiteSettings } from "../services/settingsService";
import { toWhatsAppNumber } from "../utils/helpers";
import { t } from "../i18n";

/* -------------------------------------------------------------------- */
/*  مكون: زر واتساب عائم                                                 */
/* -------------------------------------------------------------------- */
function FloatingWhatsApp() {
  const [whatsapp, setWhatsapp] = useState("201001234567");

  useEffect(() => {
    const fetchSettings = () => {
      getSiteSettings()
        .then((data) => {
          if (data?.whatsapp) {
            const cleanNum = toWhatsAppNumber(data.whatsapp);
            if (cleanNum) setWhatsapp(cleanNum);
          }
        })
        .catch(() => {});
    };

    fetchSettings();

    const handleSettingsUpdated = (e) => {
      if (e.detail?.whatsapp) {
        const cleanNum = toWhatsAppNumber(e.detail.whatsapp);
        if (cleanNum) setWhatsapp(cleanNum);
      }
    };

    window.addEventListener("sakani:settings-updated", handleSettingsUpdated);
    return () => {
      window.removeEventListener("sakani:settings-updated", handleSettingsUpdated);
    };
  }, []);


  const handleClick = (e) => {
    e.preventDefault();
    const url = `https://wa.me/${whatsapp}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      window.location.href = url;
    }
  };

  return (
    <a
      href={`https://wa.me/${whatsapp}`}
      onClick={handleClick}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-6 end-6 z-40 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl animate-whatsapp hover:scale-110 transition-transform"
      style={{ backgroundColor: "#25D366" }}
      title={t("تواصل عبر واتساب")}
    >
      <span className="absolute inset-0 rounded-full animate-pulseRing" style={{ backgroundColor: "#25D366" }} />
      <MessageCircle className="w-7 h-7 text-white relative z-10" />
    </a>
  );
}


export default FloatingWhatsApp;