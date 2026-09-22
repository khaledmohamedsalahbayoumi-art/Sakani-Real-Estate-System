import React, { useState, useEffect } from "react";
import { X, FolderTree, Sparkles } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import {
  createCategory,
  updateCategory,
} from "../../services/categoryService";
import {
  successToast,
  errorToast,
} from "../../utils/toast";

function CategoryForm({
  category,
  loadCategories,
  onClose,
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category) {
      setName(category.name || "");
      setSlug(category.slug || "");
    } else {
      setName("");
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
        slug: slug.trim() || undefined,
      };

      if (category) {
        await updateCategory(category.id, payload);
        successToast("تم تعديل القسم بنجاح");
      } else {
        await createCategory(payload);
        successToast("تم إضافة القسم بنجاح");
      }

      if (loadCategories) {
        await loadCategories();
      }

      onClose();
    } catch (error) {
      errorToast(
        error.response?.data?.message ||
        "حدث خطأ أثناء حفظ القسم"
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-stone-200" dir="rtl">
        {/* Header */}
        <div
          className="flex items-center justify-between px-7 py-5"
          style={{ backgroundColor: COFFEE.dark }}
        >
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-3">
            <FolderTree size={24} style={{ color: COFFEE.gold }} />
            {category ? "تعديل بيانات القسم" : "إضافة قسم عقاري جديد"}
          </h2>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div>
            <label className="block mb-2 font-bold text-stone-800 text-sm">
              اسم القسم <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: إيجار، بيع، شاليهات، أراضي..."
              className="w-full border border-stone-200 rounded-2xl px-4 py-3.5 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 text-stone-800 font-semibold"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block mb-2 font-bold text-stone-800 text-sm">
              الرابط اللطيف (Slug) <span className="text-stone-400 font-normal">(اختياري بالإنجليزية)</span>
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="مثال: rent, buy, chalets..."
              className="w-full border border-stone-200 rounded-2xl px-4 py-3.5 outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 text-stone-700 font-mono text-sm text-left"
              dir="ltr"
            />
            <p className="mt-1.5 text-xs text-stone-400">
              إذا تركته فارغاً سيتم توليد المعرف تلقائياً من اسم القسم.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-2xl border border-stone-200 text-stone-600 font-bold hover:bg-stone-50 transition"
            >
              إلغاء
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-8 py-3 rounded-2xl font-extrabold text-white shadow-lg transition-all duration-200 hover:opacity-95 disabled:opacity-50"
              style={{ backgroundColor: COFFEE.gold }}
            >
              {loading ? "جاري الحفظ..." : category ? "حفظ التعديلات" : "إضافة القسم"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CategoryForm;