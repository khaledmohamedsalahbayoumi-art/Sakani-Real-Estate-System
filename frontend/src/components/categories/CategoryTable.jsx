import React from "react";
import CategoryRow from "./CategoryRow";

function CategoryTable({ categories = [], onManage, onEdit, onDelete }) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden"
      dir="rtl"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-base">
          <thead className="bg-stone-100/80">
            <tr>
              <th className="px-6 py-5 text-right font-bold text-stone-700">
                اسم القسم
              </th>

              <th className="px-6 py-5 text-center font-bold text-stone-700">
                الرابط اللطيف (Slug)
              </th>

              <th className="px-6 py-5 text-center font-bold text-stone-700">
                عدد العقارات
              </th>

              <th className="px-6 py-5 text-center font-bold text-stone-700">
                الإجراءات
              </th>
            </tr>
          </thead>

          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-20 text-center text-stone-400 font-semibold text-lg"
                >
                  لا توجد أقسام حالياً. اضغط على "+ إضافة قسم جديد" للبدء.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  onManage={onManage}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CategoryTable;