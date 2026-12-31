import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ImagePlus, X } from "lucide-react";
import { Link } from "react-router-dom";
import { FINISHING_LABELS, FURNISHING_LABELS } from "../constants/propertyOptions";
import useSeo from "../hooks/useSeo";
import { getLocations } from "../services/locationService";
import { getPropertyTypes } from "../services/propertyTypeService";
import { submitProperty } from "../services/submissionService";
import { isValidPhone, toPhoneInput } from "../utils/helpers";
import { addImageFiles, shrinkImage } from "../utils/images";
import { t, tl } from "../i18n";

const MAX_IMAGES = 6;
const TOO_MANY_REQUESTS = 429;
const EMPTY_FORM = {
  listing_type: "sell", property_type_id: "", location_id: "", price: "", area: "", rooms: "", bathrooms: "",
  floor: "", finishing: "", furnishing: "", description: "", name: "", phone: "",
};
const SLUGS = { sell: ["buy", "sell"], rent: ["rent"] };

const inputClass =
  "w-full border-2 border-zinc-200 rounded-2xl px-4 py-3 mt-2 text-base outline-none bg-white focus:border-teal-700";

function Field({ label, optional = false, className = "", children }) {
  return (
    <label className={`block font-bold ${className}`} style={{ color: "var(--dark)" }}>
      {label} {optional && <span className="text-sm font-normal text-zinc-500">{t("(اختياري)")}</span>}
      {children}
    </label>
  );
}

function Options({ items }) {
  return Object.entries(items).map(([value, label]) => <option key={value} value={value}>{label}</option>);
}

function PhotosField({ images, onAdd, onRemove }) {
  const previews = useMemo(() => images.map((file) => ({ file, url: URL.createObjectURL(file) })), [images]);
  useEffect(() => () => previews.forEach(({ url }) => URL.revokeObjectURL(url)), [previews]);

  return (
    <div>
      <label className="block rounded-2xl border-2 border-dashed border-zinc-300 p-6 text-center cursor-pointer hover:border-teal-700 focus-within:ring-4 focus-within:ring-teal-700/30">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => {
            onAdd(Array.from(e.target.files));
            e.target.value = "";
          }}
        />
        <ImagePlus className="w-8 h-8 mx-auto mb-2 text-teal-700" aria-hidden="true" />
        <span className="font-bold">{t("ضيف صور العقار")}</span>
        <span className="block text-sm text-zinc-500 mt-1">{t("لحد {n} صور، والأولى هي الرئيسية", { n: MAX_IMAGES })}</span>
      </label>
      {previews.length > 0 && (
        <ul className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-4">
          {previews.map(({ file, url }, index) => (
            <li key={url} className="relative aspect-square rounded-xl overflow-hidden bg-zinc-100">
              <img src={url} alt={t("صورة {n}", { n: index + 1 })} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(file)}
                aria-label={t("حذف الصورة {n}", { n: index + 1 })}
                className="absolute top-1 end-1 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function errorText(error) {
  if (error.response?.status === TOO_MANY_REQUESTS) return t("عدد الطلبات كتير، حاول تاني بعد شوية.");
  const failedFields = Object.keys(error.response?.data?.errors || {});
  if (failedFields.some((field) => field.startsWith("images"))) {
    return t("فيه صورة مش مقبولة. استخدم صور JPG أو PNG أو WebP.");
  }
  return failedFields.length > 0
    ? t("راجع البيانات اللي كتبتها وحاول تاني.")
    : t("تعذر إرسال الطلب، حاول مرة أخرى.");
}

/** Owners offer their property; it shows on the site only after staff approve it. */
function ListProperty() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const [types, setTypes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  useSeo({ title: t("اعرض عقارك"), description: t("ابعت بيانات وصور عقارك، وهنراجعها ونعرضه على الموقع.") });

  useEffect(() => {
    window.scrollTo({ top: 0 });
    Promise.all([getPropertyTypes(), getLocations()])
      .then(([typeList, locationList]) => {
        setTypes(typeList);
        setLocations(locationList);
      })
      .catch((err) => {
        console.error(err);
        setError(t("مقدرناش نحمّل الصفحة كاملة، اعمل تحديث وحاول تاني."));
      });
  }, []);

  // Types belong to a category; when none fits the purpose, offer them all.
  const fitting = types.filter((type) => SLUGS[form.listing_type].includes(type.category?.slug));
  const typeOptions = fitting.length > 0 ? fitting : types;

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleAddImages = (files) => {
    const next = addImageFiles(images, files);
    setError(next.length > MAX_IMAGES ? t("أقصى عدد {n} صور", { n: MAX_IMAGES }) : "");
    setImages(next.slice(0, MAX_IMAGES));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(form.phone)) {
      setError(t("رقم الموبايل لازم يكون 11 رقم"));
      return;
    }
    setSending(true);
    setError("");
    try {
      await submitProperty(form, await Promise.all(images.map(shrinkImage)));
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error(err);
      setError(errorText(err));
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="page text-center">
        <CheckCircle2 className="w-16 h-16 mx-auto mb-5 text-green-600" aria-hidden="true" />
        <h1 className="text-3xl font-extrabold mb-3" style={{ color: "var(--dark)" }}>{t("وصلنا عقارك")}</h1>
        <p className="text-zinc-500 mb-8">{t("هنراجع البيانات ونكلمك قبل ما ننشره على الموقع.")}</p>
        <Link to="/" className="btn btn--primary">{t("الرجوع للرئيسية")}</Link>
      </div>
    );
  }

  return (
    <div className="page">
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl sm:text-4xl font-extrabold" style={{ color: "var(--dark)" }}>{t("اعرض عقارك")}</h1>
          <p className="text-zinc-500 mt-2">{t("ابعت بيانات وصور عقارك، وهنراجعها ونعرضه على الموقع.")}</p>
        </header>

        <fieldset className="flex gap-3">
          <legend className="font-bold mb-2" style={{ color: "var(--dark)" }}>{t("عايز")}</legend>
          {[["sell", t("تبيع")], ["rent", t("تأجّر")]].map(([value, label]) => (
            <label key={value} className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="listing_type"
                value={value}
                checked={form.listing_type === value}
                onChange={() => setForm({ ...form, listing_type: value, property_type_id: "" })}
                className="peer sr-only"
              />
              <span className="block text-center rounded-2xl border-2 border-zinc-200 bg-white py-3 font-bold peer-checked:bg-teal-700 peer-checked:border-teal-700 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-teal-700/30">
                {label}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={t("نوع العقار")}>
            <select required value={form.property_type_id} onChange={set("property_type_id")} className={inputClass}>
              <option value="">{t("اختار")}</option>
              {typeOptions.map((type) => <option key={type.id} value={type.id}>{tl(type, "name")}</option>)}
            </select>
          </Field>
          <Field label={t("المنطقة")}>
            <select required value={form.location_id} onChange={set("location_id")} className={inputClass}>
              <option value="">{t("اختار")}</option>
              {locations.map((location) => <option key={location.id} value={location.id}>{tl(location, "name")}</option>)}
            </select>
          </Field>
          <Field label={form.listing_type === "rent" ? t("الإيجار الشهري (ج.م)") : t("السعر المطلوب (ج.م)")}>
            <input required type="number" min="1" max="1000000000" value={form.price} onChange={set("price")} className={inputClass} />
          </Field>
          <Field label={t("المساحة (م²)")}>
            <input required type="number" min="1" max="100000" value={form.area} onChange={set("area")} className={inputClass} />
          </Field>
          <Field label={t("عدد الغرف")}>
            <input required type="number" min="0" max="100" value={form.rooms} onChange={set("rooms")} className={inputClass} />
          </Field>
          <Field label={t("عدد الحمامات")}>
            <input required type="number" min="0" max="100" value={form.bathrooms} onChange={set("bathrooms")} className={inputClass} />
          </Field>
          <Field label={t("الدور")} optional>
            <input type="number" min="-5" max="200" value={form.floor} onChange={set("floor")} className={inputClass} />
          </Field>
          <Field label={t("التشطيب")} optional>
            <select value={form.finishing} onChange={set("finishing")} className={inputClass}>
              <option value="">{t("اختار")}</option>
              <Options items={FINISHING_LABELS} />
            </select>
          </Field>
          <Field label={t("الفرش")} optional>
            <select value={form.furnishing} onChange={set("furnishing")} className={inputClass}>
              <option value="">{t("اختار")}</option>
              <Options items={FURNISHING_LABELS} />
            </select>
          </Field>
          <Field label={t("وصف العقار")} className="sm:col-span-2">
            <textarea required rows={4} maxLength={3000} value={form.description} onChange={set("description")} placeholder={t("مثال: شقة بحري، دور تاني، قريبة من الجامعة...")} className={inputClass} />
          </Field>
        </div>

        <PhotosField images={images} onAdd={handleAddImages} onRemove={(file) => setImages(images.filter((item) => item !== file))} />

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label={t("الاسم بالكامل")}>
            <input required maxLength={255} autoComplete="name" value={form.name} onChange={set("name")} className={inputClass} />
          </Field>
          <Field label={t("رقم الهاتف")}>
            <input
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="01xxxxxxxxx"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: toPhoneInput(e.target.value) })}
              className={inputClass}
            />
          </Field>
        </div>
        <p className="text-sm text-zinc-500">{t("رقمك للتواصل معاك بس، ومش هيظهر على الموقع.")}</p>

        {error && <p role="alert" className="text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 font-semibold">{error}</p>}

        <button type="submit" disabled={sending} aria-busy={sending} className="btn btn--primary btn--block">
          {sending ? t("جاري الإرسال...") : t("إرسال العقار للمراجعة")}
        </button>
      </form>
    </div>
  );
}

export default ListProperty;
