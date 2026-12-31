import { useState } from "react";
import { X } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { FINISHING_LABELS, FURNISHING_LABELS } from "../../constants/propertyOptions";
import { t } from "../../i18n";
import SubmissionPhoto from "./SubmissionPhoto";

const fieldClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100";
const labelClass = "block text-sm font-bold mb-2 text-zinc-600";

const suggestedTitle = ({ property_type, location, listing_type }) =>
  [property_type?.name, listing_type === "rent" ? "للإيجار" : "للبيع", location && `في ${location.name}`]
    .filter(Boolean)
    .join(" ");

/**
 * Review an owner's offer; staff can correct the wording and price before publishing.
 * @param {{ submission: object, onApprove: (data: object) => Promise<void>, onReject: () => Promise<void>, onClose: () => void }} props
 */
function SubmissionDetails({ submission, onApprove, onReject, onClose }) {
  const [form, setForm] = useState({
    title: suggestedTitle(submission),
    description: submission.description,
    price: String(Number(submission.price)),
  });
  const [busy, setBusy] = useState(false);
  const isPending = submission.status === "pending";
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const run = async (task) => {
    setBusy(true);
    try {
      await task();
    } finally {
      setBusy(false);
    }
  };

  const facts = [
    [t("صاحب العقار"), submission.name],
    [t("الهاتف"), submission.phone],
    [t("الغرض"), submission.listing_type === "rent" ? t("إيجار") : t("بيع")],
    [t("نوع العقار"), submission.property_type?.name],
    [t("المكان"), submission.location?.name],
    [t("المساحة"), `${submission.area} ${t("م²")}`],
    [t("الغرف"), submission.rooms],
    [t("الحمامات"), submission.bathrooms],
    [t("الدور"), submission.floor],
    [t("التشطيب"), FINISHING_LABELS[submission.finishing]],
    [t("الفرش"), FURNISHING_LABELS[submission.furnishing]],
  ];

  return (
    <div className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-6">
      <div role="dialog" aria-modal="true" className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-5" style={{ backgroundColor: COFFEE.dark }}>
          <h2 className="text-xl font-extrabold text-white">{t("مراجعة عقار معروض")}</h2>
          <button type="button" aria-label={t("إغلاق")} onClick={onClose} className="text-white">
            <X size={26} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {submission.images_count > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: submission.images_count }, (_, index) => (
                <SubmissionPhoto key={index} submissionId={submission.id} index={index} />
              ))}
            </div>
          ) : (
            <p className="text-zinc-500">{t("مفيش صور مع العرض ده")}</p>
          )}

          <dl className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-zinc-500 mb-1">{label}</dt>
                <dd className="font-bold text-zinc-800 break-words">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>

          {isPending ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(() => onApprove({ ...form, price: Number(form.price) }));
              }}
              className="space-y-5"
            >
              <p className="text-zinc-600">{t("عدّل اللي تحبه قبل النشر. رقم صاحب العقار مش هيظهر في الموقع.")}</p>
              <label className="block">
                <span className={labelClass}>{t("اسم العقار")}</span>
                <input required maxLength={255} value={form.title} onChange={set("title")} className={fieldClass} />
              </label>
              <label className="block">
                <span className={labelClass}>{t("السعر")}</span>
                <input required type="number" min="1" step="any" value={form.price} onChange={set("price")} className={fieldClass} />
              </label>
              <label className="block">
                <span className={labelClass}>{t("الوصف")}</span>
                <textarea required rows={4} maxLength={3000} value={form.description} onChange={set("description")} className={fieldClass} />
              </label>
              <div className="flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(onReject)}
                  className="px-7 py-3 rounded-xl font-bold border border-red-600 text-red-700 hover:bg-red-50 disabled:opacity-60"
                >
                  {t("رفض العرض")}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-7 py-3 rounded-xl font-bold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60"
                >
                  {busy ? t("جاري الحفظ...") : t("موافقة ونشر في الموقع")}
                </button>
              </div>
            </form>
          ) : (
            <p className="rounded-xl bg-zinc-50 border p-4 whitespace-pre-wrap break-words">{submission.description}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubmissionDetails;
