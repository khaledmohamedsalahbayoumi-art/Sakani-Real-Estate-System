import React, { useState, useEffect } from "react";
import {
  Globe,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Share2,
  FileText,
  Save,
  CheckCircle,
} from "lucide-react";
import { COFFEE } from "../../constants/constants";
import Swal from "sweetalert2";
import { getSiteSettings, updateSiteSettings } from "../../services/settingsService";
import { t } from "../../i18n";
import EnglishField from "../EnglishField";

function SiteSettings() {
  const [form, setForm] = useState({
    site_name: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    facebook: "",
    instagram: "",
    about: "",
    site_name_en: "",
    address_en: "",
    about_en: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getSiteSettings();
        if (data) {
          setForm({
            site_name: data.site_name || "",
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            email: data.email || "",
            address: data.address || "",
            facebook: data.facebook || "",
            instagram: data.instagram || "",
            about: data.about || "",
            site_name_en: data.site_name_en || "",
            address_en: data.address_en || "",
            about_en: data.about_en || "",
          });
        }
      } catch (error) {
        console.error(t("فشل تحميل إعدادات الموقع:"), error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await updateSiteSettings(form);
      Swal.fire({
        icon: "success",
        title: t("تم الحفظ بنجاح"),
        text: t("تم تحديث إعدادات الموقع ومعلومات التواصل بنجاح."),
        confirmButtonColor: COFFEE.gold,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: t("خطأ"),
        text: error.response?.data?.message || t("تعذر حفظ الإعدادات."),
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center text-zinc-500">
        {t("جاري تحميل إعدادات الموقع...")}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 mb-8">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
          style={{ backgroundColor: COFFEE.gold }}
        >
          <Globe size={20} />
        </div>
        <div>
          <h2 className="text-2xl font-bold" style={{ color: COFFEE.dark }}>
            {t("إعدادات الموقع العامة")}
          </h2>
          <p className="text-sm text-zinc-500 mt-0.5">
            {t("تعديل اسم الموقع، أرقام التواصل، العنوان، وحسابات السوشيال ميديا")}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Globe size={16} /> {t("اسم الموقع / الشركة")}
            </label>
            <input
              type="text"
              name="site_name"
              value={form.site_name}
              onChange={handleChange}
              placeholder={t("سكني العقارية")}
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Mail size={16} /> {t("البريد الإلكتروني الرسمي")}
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="contact@sakani.com"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Phone size={16} /> {t("رقم الهاتف المباشر")}
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="01001234567"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <MessageCircle size={16} /> {t("رقم الواتساب (لزر المحادثة العائم)")}
            </label>
            <input
              type="text"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              placeholder="201001234567"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Share2 size={16} /> {t("رابط صفحة فيسبوك")}
            </label>
            <input
              type="url"
              name="facebook"
              value={form.facebook}
              onChange={handleChange}
              placeholder="https://facebook.com/..."
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Share2 size={16} /> {t("رابط صفحة إنستغرام")}
            </label>
            <input
              type="url"
              name="instagram"
              value={form.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/..."
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
            <MapPin size={16} /> {t("العنوان ومقر الشركة (يمكنك الضغط على Enter لبدء سطر جديد لكل مقر أو فرع)")}
          </label>
          <textarea
            rows={3}
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder={t("المقر الرئيسي: دمياط الجديدة - شارع الصعيدي - بجوار الكنيسة\nالفرع الثاني: رأس البر - شارع النيل")}
            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200 resize-y text-zinc-800 leading-relaxed font-medium"
          />
          <p className="mt-1 text-xs text-zinc-500">
            {t("اضغط Enter للنزول لسطر جديد لإضافة فرع آخر، وسيتم عرض كل مقر في سطر منفصل في الفوتر وأسفل الموقع.")}
          </p>
        </div>


        <div>
          <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
            <FileText size={16} /> {t("نبذة عن الموقع (تظهر في الفوتر والصفحة الرئيسية)")}
          </label>
          <textarea
            rows={3}
            name="about"
            value={form.about}
            onChange={handleChange}
            placeholder={t("شركة سكني العقارية الرائدة في البيع والشراء والإيجار...")}
            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
          />
        </div>

        {/* النسخة الإنجليزية — بتظهر للزوار لما يختاروا English */}
        <div className="rounded-2xl border border-dashed border-zinc-300 p-5 space-y-5">
          <p className="text-sm font-bold text-zinc-500">
            {t("النسخة الإنجليزية من بيانات الموقع (لو سبتها فاضية هيظهر النص العربي)")}
          </p>
          {[
            ["site_name_en", t("اسم الموقع / الشركة"), "Sakani Real Estate", false],
            ["address_en", t("العنوان"), "New Damietta - El Saidy St.", true],
            ["about_en", t("نبذة عن الموقع"), "Sakani is a leading real estate company in Damietta...", true],
          ].map(([field, label, placeholder, multiline]) => (
            <EnglishField
              key={field}
              name={field}
              label={label}
              value={form[field]}
              onChange={handleChange}
              placeholder={placeholder}
              multiline={multiline}
              rows={3}
              labelClassName="flex items-center gap-2 mb-2 font-semibold text-sm text-zinc-700"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 border-zinc-200"
            />
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
            style={{
              backgroundColor: COFFEE.gold,
              color: COFFEE.onAccent,
              opacity: saving ? 0.7 : 1,
            }}
          >
            <Save size={18} />
            {saving ? t("جاري الحفظ...") : t("حفظ إعدادات الموقع")}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SiteSettings;
