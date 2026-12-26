import { useState, useEffect } from "react";
import { X, FolderTree } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import {
  createCategory,
  updateCategory,
} from "../../services/categoryService";
import {
  successToast,
  errorToast,
} from "../../utils/toast";
import { t } from "../../i18n";
import EnglishField from "../EnglishField";

function CategoryForm({
  category,
  loadCategories,
  onClose,
}) {
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category) {
      setName(category.name || "");
      setNameEn(category.name_en || "");
      setSlug(category.slug || "");
    } else {
      setName("");
      setNameEn("");
      setSlug("");
    }
  }, [category]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        name_en: nameEn.trim() || null,
        slug: slug.trim() || undefined,
      };

      if (category) {
        await updateCategory(category.id, payload);
        successToast(t("تم تعديل القسم بنجاح"));
      } else {
        await createCategory(payload);
        successToast(t("تم إضافة القسم بنجاح"));
      }

      if (loadCategories) {
        await loadCategories();
      }

      onClose();
    } catch (error) {
      errorToast(
        error.response?.data?.message ||
        t("حدث خطأ أثناء حفظ القسم")
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-zinc-200">
        {/* Header */}
        <div
          className="flex items-center justify-between px-7 py-5"
          style={{ backgroundColor: COFFEE.dark }}
        >
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-3">
            <FolderTree size={24} style={{ color: COFFEE.gold }} />
            {category ? t("تعديل بيانات القسم") : t("إضافة قسم عقاري جديد")}
          </h2>

          <button aria-label={t("إغلاق")}
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div>
            <label className="block mb-2 font-bold text-zinc-800 text-sm">
              {t("اسم القسم")} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("مثال: إيجار، بيع، شاليهات، أراضي...")}
              className="w-full border border-zinc-200 rounded-2xl px-4 py-3.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 text-zinc-800 font-semibold"
              required
              autoFocus
            />
          </div>

          <EnglishField
            label={t("اسم القسم")}
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="e.g. Rent, Sale, Chalets..."
            labelClassName="flex items-center gap-2 mb-2 font-bold text-zinc-800 text-sm"
            className="w-full border border-zinc-200 rounded-2xl px-4 py-3.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 text-zinc-800 font-semibold"
          />

          <div>
            <label className="block mb-2 font-bold text-zinc-800 text-sm">
              {t("الرابط اللطيف (Slug)")} <span className="text-zinc-500 font-normal">{t("(اختياري بالإنجليزية)")}</span>
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={t("مثال: rent, buy, chalets...")}
              className="w-full border border-zinc-200 rounded-2xl px-4 py-3.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 text-zinc-700 font-mono text-sm text-start"
              dir="ltr"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              {t("إذا تركته فارغاً سيتم توليد المعرف تلقائياً من اسم القسم.")}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-2xl border border-zinc-200 text-zinc-600 font-bold hover:bg-zinc-50 transition"
            >
              {t("إلغاء")}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-8 py-3 rounded-2xl font-extrabold text-white shadow-lg transition-all duration-200 hover:opacity-95 disabled:opacity-50"
              style={{ backgroundColor: COFFEE.gold }}
            >
              {loading ? t("جاري الحفظ...") : category ? t("حفظ التعديلات") : t("إضافة القسم")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CategoryForm;