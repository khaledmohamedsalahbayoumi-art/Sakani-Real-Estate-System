  import { useState } from "react";
  import {
    X,
    MapPin,
    Building2,
    Ruler,
    BedDouble,
    Wallet,
    MessageSquare,
    User,
    Phone,
    Send,
  } from "lucide-react";
  import { COFFEE } from "../constants/constants";
import Swal from "sweetalert2";

import { createNeedRequest } from "../services/needRequestService";
import { t } from "../i18n";
import { isValidPhone, toPhoneInput } from "../utils/helpers";

  /* الفيلد مكوّن ثابت برّه BuyRequestForm عشان مايتعملوش remount مع كل حرف */
  function Field({ icon: Icon, label, children }) {
    return (
      <div>
        <label className="font-bold text-base flex items-center gap-2" style={{ color: COFFEE.dark }}>
          <Icon className="w-5 h-5" style={{ color: COFFEE.gold }} />
          {label}
        </label>
        {children}
      </div>
    );
  }

  const inputBase =
    "w-full border-2 rounded-2xl p-4 mt-2 text-base transition-all duration-300 outline-none bg-white";

  function BuyRequestForm({ onClose }) {
    const [form, setForm] = useState({
      location: "",
      propertyType: "",
      area: "",
      rooms: "",
      budget: "",
      notes: "",
      name: "",
      phone: "",
    });
    const [sending, setSending] = useState(false);
  
    const change = (e) => {
      const { name, value } = e.target;
      setForm({ ...form, [name]: name === "phone" ? toPhoneInput(value) : value });
    };
     
    

const submit = async () => {
  if (sending) return;
  if (!isValidPhone(form.phone)) {
    Swal.fire({
      icon: "warning",
      title: t("رقم الموبايل لازم يكون 11 رقم"),
      confirmButtonColor: COFFEE.gold,
    });
    return;
  }
  setSending(true);
  try {

    await createNeedRequest({
      name: form.name,
      phone: form.phone,

      listing_type: "buy",

      property_type: form.propertyType,

      location: form.location,

      budget: form.budget,

      area: form.area || null,

      rooms: form.rooms || null,

      notes: form.notes,
    });

    window.dispatchEvent(new CustomEvent("sakani:refresh-notifications"));

   await Swal.fire({
  icon: "success",
  title: t("تم إرسال الطلب"),
  text: t("سيتم التواصل معك في أقرب وقت."),
  confirmButtonColor: COFFEE.gold,
});

onClose();

  } catch (error) {
    console.error(error);
   Swal.fire({
  icon: "error",
  title: t("حدث خطأ"),
  text: t("تعذر إرسال الطلب، حاول مرة أخرى."),
  confirmButtonColor: COFFEE.gold,
});
  } finally {
    setSending(false);
  }
};

    return (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fadeIn"
        style={{ backgroundColor: "rgba(23,25,28,0.55)", backdropFilter: "blur(4px)" }}
      >
        <div
          className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl animate-popIn"
          style={{ backgroundColor: COFFEE.creamSoft }}
        >
          {/* الهيدر */}
          <div
            className="sticky top-0 z-10 flex items-center justify-between px-8 sm:px-10 py-6 rounded-t-3xl"
            style={{ backgroundColor: COFFEE.darkest }}
          >
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full flex items-center justify-center border-2 hover:bg-white/10 hover:rotate-90 transition-all duration-300"
              style={{ borderColor: COFFEE.gold }}
              aria-label={t("إغلاق")}
            >
              <X className="w-5 h-5" style={{ color: COFFEE.gold }} />
            </button>
            <div className="text-center flex-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: COFFEE.cream }}>
                {t("طلب شراء")}
              </h2>
              <p className="text-sm mt-2" style={{ color: `${COFFEE.cream}99` }}>
                {t("املأ البيانات وهنتواصل معاك في أقرب وقت")}
              </p>
            </div>
            <div className="w-10" />
          </div>

          {/* الحقول */}
          <div className="px-8 sm:px-10 py-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field icon={MapPin} label={t("المنطقة")}>
  <input
    name="location"
    value={form.location}
    onChange={change}
    className={inputBase}
    style={{ borderColor: "#E4E4E7" }}
    placeholder={t("مثال: الحي الأول")}
  />
</Field>

       <Field icon={Building2} label={t("نوع العقار")}>
  <input
    name="propertyType"
    value={form.propertyType}
    onChange={change}
    className={inputBase}
    style={{ borderColor: "#E4E4E7" }}
    onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
    onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
    placeholder={t("مثال: شقة، فيلا، محل...")}
  />
</Field>

              <Field icon={Ruler} label={t("المساحة")}>
                <input
                  name="area"
                  value={form.area}
                  onChange={change}
                  className={inputBase}
                  style={{ borderColor: "#E4E4E7" }}
                  onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                  onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
                  placeholder={t("مثال: 180 متر")}
                />
              </Field>

              <Field icon={BedDouble} label={t("عدد الغرف")}>
                <input
                  type="number"
                  name="rooms"
                  value={form.rooms}
                  onChange={change}
                  className={inputBase}
                  style={{ borderColor: "#E4E4E7" }}
                  onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                  onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
                />
              </Field>
            </div>

            <Field icon={Wallet} label={t("الميزانية")}>
              <input
                name="budget"
                value={form.budget}
                onChange={change}
                className={inputBase}
                style={{ borderColor: "#E4E4E7" }}
                onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
                placeholder={t("مثال: 1500000")}
              />
            </Field>

            <Field icon={MessageSquare} label={t("ملاحظات")}>
              <textarea
                rows="4"
                name="notes"
                value={form.notes}
                onChange={change}
                className={`${inputBase} resize-none`}
                style={{ borderColor: "#E4E4E7" }}
                onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
              />
            </Field>

            <div className="h-px w-full" style={{ backgroundColor: "#E4E4E7" }} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Field icon={User} label={t("الاسم")}>
                <input
                  name="name"
                  value={form.name}
                  onChange={change}
                  className={inputBase}
                  style={{ borderColor: "#E4E4E7" }}
                  onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                  onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
                />
              </Field>

              <Field icon={Phone} label={t("رقم الهاتف")}>
                <input
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="01xxxxxxxxx"
                  value={form.phone}
                  onChange={change}
                  className={inputBase}
                  style={{ borderColor: "#E4E4E7" }}
                  onFocus={(e) => (e.target.style.borderColor = COFFEE.gold)}
                  onBlur={(e) => (e.target.style.borderColor = "#E4E4E7")}
                />
              </Field>
            </div>

            <button
              onClick={submit}
              disabled={sending}
              aria-busy={sending}
              className="btn btn--primary btn--block"
            >
              {sending ? (
                t("جاري الإرسال...")
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  {t("إرسال الطلب")}
                </>
              )}
            </button>
          </div>
        </div>

        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-fadeIn { animation: fadeIn 0.3s ease-out; }

          @keyframes popIn {
            from { opacity: 0; transform: scale(0.92) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .animate-popIn { animation: popIn 0.35s cubic-bezier(.34,1.56,.64,1); }
        `}</style>
      </div>
    );
  }

  export default BuyRequestForm;