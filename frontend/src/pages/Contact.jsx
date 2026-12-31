import { useState, useEffect } from "react";

import {
  Phone,
  MapPin,
  Mail,
} from "lucide-react";

import Reveal from "../components/Reveal";
import SectionHeader from "../components/SectionHeader";

import { COFFEE } from "../constants/constants";
import { sendContactMessage } from "../services/contactService";
import { getSiteSettings } from "../services/settingsService";
import useSeo from "../hooks/useSeo";
import { t, tl } from "../i18n";
import { isValidPhone, toPhoneInput } from "../utils/helpers";

/* -------------------------------------------------------------------- */
/*  صفحة: تواصل معنا                                                     */
/* -------------------------------------------------------------------- */
function Contact() {
  useSeo({ title: t("تواصل معنا"), description: t("كلمنا أو ابعتلنا رسالة وهنرد عليك في أقرب وقت.") });
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [settings, setSettings] = useState({
    phone: "01067725976",
    address: t("دمياط الجديدة، مصر"),
    email: "sakani.eg23@gmail.com",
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
      .catch((err) => console.error(t("فشل تحميل إعدادات التواصل:"), err));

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

  return (
    <div className="page">
      <div className="w-full max-w-3xl mx-auto">
        <div className="animate-heroFade">
          <SectionHeader
            as="h1"
            center
            eyebrow={t("تواصل")}
            title={t("تواصل معنا")}
            lead={t("هنرد عليك في أقرب وقت، إحنا هنا عشان نساعدك")}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div
            className="card flex flex-col items-center justify-center text-center p-6 min-h-[128px]"
          >
            <Phone className="w-6 h-6 mb-4" aria-hidden="true" style={{ color: COFFEE.gold }} />
            <a
              href={`tel:${settings.phone}`}
              className="font-bold text-sm sm:text-base break-words hover:underline"
              style={{ color: COFFEE.dark }}
              dir="ltr"
            >
              {settings.phone || "01067725976"}
            </a>
          </div>

          <div
            className="card flex flex-col items-center justify-center text-center p-6 min-h-[128px]"
          >
            <div className="flex flex-col gap-2.5 items-center w-full">
              {tl(settings, "address") ? (
                tl(settings, "address")
                  .split("\n")
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((branch, idx) => (
                    <div key={idx} className="flex items-center gap-2 justify-center">
                      <MapPin className="w-5 h-5 shrink-0" style={{ color: COFFEE.gold }} />
                      <span className="font-bold text-xs sm:text-sm leading-relaxed" style={{ color: COFFEE.dark }}>
                        {branch}
                      </span>
                    </div>
                  ))
              ) : (
                <div className="flex items-center gap-2 justify-center">
                  <MapPin className="w-5 h-5 shrink-0" style={{ color: COFFEE.gold }} />
                  <span className="font-bold text-xs sm:text-sm" style={{ color: COFFEE.dark }}>
                    {t("دمياط الجديدة، مصر")}
                  </span>
                </div>
              )}
            </div>
          </div>


          <div
            className="card flex flex-col items-center justify-center text-center p-6 min-h-[128px]"
          >
            <Mail className="w-6 h-6 mb-4" aria-hidden="true" style={{ color: COFFEE.gold }} />
            <a
              href={`mailto:${settings.email}`}
              className="font-bold text-xs sm:text-sm break-all hover:underline"
              style={{ color: COFFEE.dark }}
              dir="ltr"
            >
              {settings.email || "sakani.eg23@gmail.com"}
            </a>
          </div>
        </div>


        {sent ? (
          <div className="animate-fadePop card p-10 text-center">
            <svg viewBox="0 0 52 52" className="w-16 h-16 mx-auto mb-3">
              <circle cx="26" cy="26" r="25" fill="none" stroke={COFFEE.gold} strokeWidth="2" />
              <path
                fill="none"
                stroke={COFFEE.gold}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14 27l8 8 16-16"
                className="animate-drawCheck"
              />
            </svg>
            <p className="font-bold text-lg" style={{ color: COFFEE.dark }}>
              {t("تم إرسال رسالتك بنجاح")}
            </p>
            <p className="text-zinc-500 text-sm mt-2">{t("هيتواصل معاك فريقنا في أقرب وقت")}</p>
          </div>
        ) : (
          <Reveal
            as="div"
            className="card p-6 sm:p-10 grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            <div className="sm:col-span-1">
              <label className="block text-base font-bold mb-2.5" style={{ color: COFFEE.dark }}>
                {t("الاسم بالكامل")}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("اكتب اسمك بالكامل")}
                className="w-full box-border rounded-xl border-2 px-5 py-4 text-base focus:ring-2 outline-none transition-all"
                style={{ borderColor: "#E4E4E7" }}
                onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-base font-bold mb-2.5" style={{ color: COFFEE.dark }}>
                {t("رقم الهاتف")}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(toPhoneInput(e.target.value))}
                placeholder="01xxxxxxxxx"
                className="w-full box-border rounded-xl border-2 px-5 py-4 text-base focus:ring-2 outline-none transition-all"
                style={{ borderColor: "#E4E4E7" }}
                onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-base font-bold mb-2.5" style={{ color: COFFEE.dark }}>
                {t("رسالتك")}
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t("اكتب رسالتك هنا")}
                rows={6}
                className="w-full box-border rounded-xl border-2 px-5 py-4 text-base focus:ring-2 outline-none transition-all resize-none"
                style={{ borderColor: "#E4E4E7" }}
                onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
              />
            </div>

            {formError && (
              <p className="text-red-500 text-sm sm:col-span-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 font-semibold">
                {formError}
              </p>
            )}

            <button
              type="button"
              onClick={async () => {

  if (!name.trim() || !phone.trim() || !message.trim()) {
    setFormError(t("من فضلك املأ كل الحقول"));
    return;
  }

  if (!isValidPhone(phone)) {
    setFormError(t("رقم الموبايل لازم يكون 11 رقم"));
    return;
  }

  try {

    setFormError("");

    await sendContactMessage({
      name,
      phone,
      message,
      email: "",
      subject: "",
    });

    window.dispatchEvent(new CustomEvent("sakani:refresh-notifications"));
    setSent(true);

    setName("");
    setPhone("");
    setMessage("");

  } catch (error) {

    console.log(error);

    setFormError(t("حدث خطأ أثناء إرسال الرسالة"));

  }

}}
              className="btn-shimmer sm:col-span-2 py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-[1.02] active:scale-95"
              style={{ backgroundColor: COFFEE.gold, color: COFFEE.onAccent }}
            >
              {t("إرسال الرسالة")}
            </button>
          </Reveal>
        )}
      </div>
    </div>
  );
}



export default Contact;