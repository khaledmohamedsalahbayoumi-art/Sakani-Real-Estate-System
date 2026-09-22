import React from "react";
import { FolderOpen, Edit, Trash2, Building2 } from "lucide-react";
import { COFFEE } from "../../constants/constants";

function CategoryRow({ category, onManage, onEdit, onDelete }) {
  const count = category.properties_count ?? category.itemsCount ?? 0;

  return (
    <tr className="border-t border-stone-100 hover:bg-stone-50/80 transition-colors">
      {/* اسم القسم */}
      <td className="px-6 py-5 font-bold text-stone-800">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-amber-800"
            style={{ backgroundColor: "rgba(204,154,58,0.12)" }}
          >
            <Building2 size={20} style={{ color: COFFEE.gold }} />
          </div>
          <div>
            <div className="text-base text-stone-900 font-bold">{category.name}</div>
            <div className="text-xs text-stone-400 font-medium">#{category.id}</div>
          </div>
        </div>
      </td>

      {/* الرابط اللطيف Slug */}
      <td className="px-6 py-5 text-center font-mono text-sm text-stone-500">
        <span className="bg-stone-100 px-3 py-1 rounded-lg text-stone-600 font-medium text-xs">
          {category.slug || "—"}
        </span>
      </td>

      {/* عدد العقارات */}
      <td className="px-6 py-5 text-center">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs"
          style={{
            backgroundColor: count > 0 ? "rgba(204,154,58,0.15)" : "#F3F4F6",
            color: count > 0 ? COFFEE.dark : "#6B7280",
          }}
        >
          <Building2 size={13} />
          {count} {count === 1 ? "عقار" : "عقارات"}
        </span>
      </td>

      {/* الإجراءات */}
      <td className="px-6 py-5">
        <div className="flex justify-center items-center gap-2">
          {/* إدارة وعرض عقارات القسم */}
          <button
            onClick={() => onManage(category)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition text-amber-900 bg-amber-50 hover:bg-amber-100"
            title="إدارة العقارات التابعة لهذا القسم"
          >
            <FolderOpen size={16} />
            <span>عرض العقارات</span>
          </button>

          {/* تعديل القسم */}
          {onEdit && (
            <button
              onClick={() => onEdit(category)}
              className="w-9 h-9 rounded-xl hover:bg-stone-100 flex items-center justify-center transition text-stone-600 hover:text-stone-900"
              title="تعديل اسم القسم"
            >
              <Edit size={16} />
            </button>
          )}

          {/* حذف القسم */}
          {onDelete && (
            <button
              onClick={() => onDelete(category)}
              className="w-9 h-9 rounded-xl hover:bg-red-50 flex items-center justify-center transition text-red-500 hover:text-red-700"
              title="حذف القسم"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export default CategoryRow;