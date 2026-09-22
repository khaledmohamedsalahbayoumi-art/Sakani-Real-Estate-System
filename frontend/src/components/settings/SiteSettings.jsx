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
          });
        }
      } catch (error) {
        console.error("فشل تحميل إعدادات الموقع:", error);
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
        title: "تم الحفظ بنجاح",
        text: "تم تحديث إعدادات الموقع ومعلومات التواصل بنجاح.",
        confirmButtonColor: COFFEE.gold,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: error.response?.data?.message || "تعذر حفظ الإعدادات.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center text-stone-400">
        جاري تحميل إعدادات الموقع...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-8 mb-8" dir="rtl">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-stone-100">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
          style={{ backgroundColor: COFFEE.gold }}
        >
          <Globe size={20} />
        </div>
        <div>
          <h2 className="text-2xl font-bold" style={{ color: COFFEE.dark }}>
            إعدادات الموقع العامة
          </h2>
          <p className="text-sm text-stone-400 mt-0.5">
            تعديل اسم الموقع، أرقام التواصل، العنوان، وحسابات السوشيال ميديا
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Globe size={16} /> اسم الموقع / الشركة
            </label>
            <input
              type="text"
              name="site_name"
              value={form.site_name}
              onChange={handleChange}
              placeholder="سكني العقارية"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Mail size={16} /> البريد الإلكتروني الرسمي
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="contact@sakani.com"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Phone size={16} /> رقم الهاتف المباشر
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="01001234567"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <MessageCircle size={16} /> رقم الواتساب (لزر المحادثة العائم)
            </label>
            <input
              type="text"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              placeholder="201001234567"
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Share2 size={16} /> رابط صفحة فيسبوك
            </label>
            <input
              type="url"
              name="facebook"
              value={form.facebook}
              onChange={handleChange}
              placeholder="https://facebook.com/..."
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
              <Share2 size={16} /> رابط صفحة إنستغرام
            </label>
            <input
              type="url"
              name="instagram"
              value={form.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/..."
              className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
            <MapPin size={16} /> العنوان ومقر الشركة (يمكنك الضغط على Enter لبدء سطر جديد لكل مقر أو فرع)
          </label>
          <textarea
            rows={3}
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder={"المقر الرئيسي: دمياط الجديدة - شارع الصعيدي - بجوار الكنيسة\nالفرع الثاني: رأس البر - شارع النيل"}
            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200 resize-y text-stone-800 leading-relaxed font-medium"
          />
          <p className="mt-1 text-xs text-stone-400">
            اضغط Enter للنزول لسطر جديد لإضافة فرع آخر، وسيتم عرض كل مقر في سطر منفصل في الفوتر وأسفل الموقع.
          </p>
        </div>


        <div>
          <label className="flex items-center gap-2 mb-2 font-semibold text-sm" style={{ color: COFFEE.dark }}>
            <FileText size={16} /> نبذة عن الموقع (تظهر في الفوتر والصفحة الرئيسية)
          </label>
          <textarea
            rows={3}
            name="about"
            value={form.about}
            onChange={handleChange}
            placeholder="شركة سكني العقارية الرائدة في البيع والشراء والإيجار..."
            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-yellow-200 border-stone-200"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
            style={{
              backgroundColor: COFFEE.gold,
              color: COFFEE.darkest,
              opacity: saving ? 0.7 : 1,
            }}
          >
            <Save size={18} />
            {saving ? "جاري الحفظ..." : "حفظ إعدادات الموقع"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SiteSettings;
