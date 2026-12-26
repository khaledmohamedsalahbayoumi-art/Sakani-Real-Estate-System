import React from "react";
import CategoryRow from "./CategoryRow";
import { t } from "../../i18n";

function CategoryTable({ categories = [], onManage, onEdit, onDelete }) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-base">
          <thead className="bg-zinc-100/80">
            <tr>
              <th className="px-6 py-5 text-start font-bold text-zinc-700">
                {t("اسم القسم")}
              </th>

              <th className="px-6 py-5 text-center font-bold text-zinc-700">
                {t("الرابط اللطيف (Slug)")}
              </th>

              <th className="px-6 py-5 text-center font-bold text-zinc-700">
                {t("عدد العقارات")}
              </th>

              <th className="px-6 py-5 text-center font-bold text-zinc-700">
                {t("الإجراءات")}
              </th>
            </tr>
          </thead>

          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-20 text-center text-zinc-500 font-semibold text-lg"
                >
                  {t("لا توجد أقسام حالياً. اضغط على")} t("+ إضافة قسم جديد") {t("للبدء.")}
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