import { useState } from "react";
import { X, User, Phone, MapPin, CheckCircle2, Home, MessageSquare, CalendarClock } from "lucide-react";
import { COFFEE } from "../constants/constants";
import { SAMPLE_IMG, fmtPrice, isValidPhone, optimizeImage, toPhoneInput } from "../utils/helpers";
import { createReservation } from "../services/reservationService";
import { viewingDayRange, viewingHours } from "../utils/viewingTimes";
import { locale, t, tl } from "../i18n";

const EMPTY_FORM = { name: "", phone: "", message: "", day: "", time: "" };

const formatHour = (time) =>
  new Date(`2000-01-01T${time}`).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });

/** The server explains a refused viewing time (taken, too late) in Arabic. */
function errorText(error) {
  if (error.response?.status === 429) return t("عدد الطلبات كتير، حاول تاني بعد شوية.");
  const refusedTime = error.response?.data?.errors?.viewing_at?.[0];
  return refusedTime ? t(refusedTime) : t("تعذر إرسال الطلب، حاول مرة أخرى.");
}

function ReservationModal({ open, property, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!open || !property) return null;

  const image =
    property.images && property.images.length
      ? optimizeImage(property.images[0].image_url, 320)
      : SAMPLE_IMG(property.id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "phone" ? toPhoneInput(value) : value });
  };

  // The hours depend on the day, so a new day needs a new choice.
  const handleDayChange = (e) => setForm({ ...form, day: e.target.value, time: "" });
  const dayRange = viewingDayRange();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidPhone(form.phone)) {
      setError(t("رقم الموبايل لازم يكون 11 رقم"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      await createReservation({
        property_id: property.id,
        name: form.name,
        phone: form.phone,
        message: form.message,
        viewing_at: form.day && form.time ? `${form.day}T${form.time}` : null,
      });

      window.dispatchEvent(new CustomEvent("sakani:refresh-notifications"));
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setError("");
    setForm(EMPTY_FORM);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {success ? (
          /* -------- حالة النجاح -------- */
          <div className="p-10 flex flex-col items-center text-center gap-4 overflow-y-auto">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#DCFCE7" }}
            >
              <CheckCircle2 className="w-9 h-9" style={{ color: "#16A34A" }} />
            </div>

            <h3 className="text-xl font-extrabold" style={{ color: COFFEE.dark }}>
              {t("تم إرسال طلبك بنجاح")}
            </h3>

            <p className="text-zinc-500 leading-6">
              {t("هيتواصل معاك فريقنا في أقرب وقت لتأكيد حجز")}
              <span className="font-bold"> {tl(property, "title")}</span>
            </p>

            <button
              onClick={handleClose}
              className="btn btn--primary btn--block mt-2"
            >
              {t("تمام")}
            </button>
          </div>
        ) : (
          <div className="overflow-y-auto">
            {/* -------- شريط صورة العقار -------- */}
            <div className="relative w-full shrink-0 max-h-56 flex items-center justify-center overflow-hidden" style={{ backgroundColor: COFFEE.darkest }}>
              <img
                src={image}
                alt={tl(property, "title")}
                className="w-full h-full max-h-56 object-contain"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, rgba(23,25,28,0.85) 0%, rgba(23,25,28,0.15) 40%, rgba(23,25,28,0) 65%)",
                }}
              />

              <button aria-label={t("إغلاق")}
                onClick={handleClose}
                className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center hover:rotate-90 transition-transform duration-300"
              >
                <X className="w-5 h-5" style={{ color: COFFEE.dark }} />
              </button>

              <div className="absolute bottom-3 start-5 end-5 text-white">
                <p className="font-extrabold text-lg leading-snug truncate">
                  {tl(property, "title")}
                </p>
                <div className="flex items-center gap-2 text-xs text-white/85 mt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tl(property.location, "name")}</span>
                </div>
              </div>
            </div>

            {/* -------- ملخص السعر -------- */}
            <div
              className="flex items-center justify-between px-6 py-2 min-h-12 border-b"
              style={{ borderColor: "#E4E4E7", backgroundColor: "#F7F8FA" }}
            >
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 shrink-0" style={{ color: COFFEE.gold }} />
                <span className="text-sm text-zinc-500">
                  {property.category?.slug === "rent" ? t("إيجار شهري") : t("سعر العقار")}
                </span>
              </div>
              <span
                className="font-extrabold text-lg whitespace-nowrap"
                style={{ color: COFFEE.gold }}
              >
                {fmtPrice(property.price)}
              </span>
            </div>

            {/* -------- الفورم -------- */}
            <div className="p-6">
              <h2
                className="text-lg font-extrabold mb-1"
                style={{ color: COFFEE.dark }}
              >
                {t("احجز العقار")}
              </h2>
              <p className="text-zinc-500 text-sm mb-4">
                {t("اكتب بياناتك وهنتواصل معاك في أسرع وقت")}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2 px-1">
                    {t("الاسم بالكامل")}
                  </label>
                  <div className="relative">
                    <User
                      className="absolute top-1/2 -translate-y-1/2 start-4 w-5 h-5 text-zinc-500 pointer-events-none"
                    />
                    <input
                      type="text"
                      name="name"
                      placeholder={t("مثال: أحمد محمد")}
                      value={form.name}
                      onChange={handleChange}
                      className="w-full border rounded-2xl py-2 min-h-12 ps-16 pe-4 text-[15px] outline-none transition focus:ring-2"
                      style={{ borderColor: "#E4E4E7" }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2 px-1">
                    {t("رقم الهاتف")}
                  </label>
                  <div className="relative">
                    <Phone
                      className="absolute top-1/2 -translate-y-1/2 start-4 w-5 h-5 text-zinc-500 pointer-events-none"
                    />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="01xxxxxxxxx"
                      inputMode="numeric"
                      value={form.phone}
                      onChange={handleChange}
                      className="w-full border rounded-2xl py-2 min-h-12 ps-16 pe-4 text-[15px] text-start outline-none transition focus:ring-2"
                      style={{ borderColor: "#E4E4E7", unicodeBidi: "plaintext" }}
                      required
                    />
                  </div>
                </div>

                <fieldset>
                  <legend className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 mb-2 px-1">
                    <CalendarClock className="w-4 h-4" aria-hidden="true" />
                    {t("ميعاد المعاينة")} <span className="font-normal">{t("(اختياري)")}</span>
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      aria-label={t("يوم المعاينة")}
                      min={dayRange.min}
                      max={dayRange.max}
                      value={form.day}
                      onChange={handleDayChange}
                      className="w-full border rounded-2xl py-2 min-h-12 px-4 text-[15px] outline-none transition focus:ring-2 bg-white"
                      style={{ borderColor: "#E4E4E7" }}
                    />
                    <select
                      name="time"
                      aria-label={t("ساعة المعاينة")}
                      value={form.time}
                      onChange={handleChange}
                      disabled={!form.day}
                      required={Boolean(form.day)}
                      className="w-full border rounded-2xl py-2 min-h-12 px-4 text-[15px] outline-none transition focus:ring-2 bg-white disabled:bg-zinc-100"
                      style={{ borderColor: "#E4E4E7" }}
                    >
                      <option value="">{t("الساعة")}</option>
                      {form.day && viewingHours(form.day).map((time) => (
                        <option key={time} value={time}>{formatHour(time)}</option>
                      ))}
                    </select>
                  </div>
                </fieldset>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 mb-2 px-1">
                    {t("ملاحظات أو استفسار")} <span className="font-normal text-zinc-500">{t("(اختياري)")}</span>
                  </label>
                  <div className="relative">
                    <MessageSquare
                      className="absolute top-4 start-4 w-5 h-5 text-zinc-500 pointer-events-none"
                    />
                    <textarea
                      name="message"
                      placeholder={t("اكتب أي تفاصيل حابب تقولها لينا...")}
                      value={form.message}
                      onChange={handleChange}
                      rows={2}
                      className="w-full border rounded-2xl py-2 min-h-12 ps-16 pe-4 text-[15px] outline-none transition focus:ring-2 resize-none"
                      style={{ borderColor: "#E4E4E7" }}
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-4 py-3 font-semibold">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn--primary btn--block mt-2"
                >
                  {loading ? t("جاري الإرسال...") : t("إرسال طلب الحجز")}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReservationModal;