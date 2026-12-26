import React from "react";
import CategoryItemRow from "./CategoryItemRow";
import { t } from "../../i18n";

function CategoryItemsTable({
  items = [],
  onEdit,
  onDelete,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden"
    >
      <table className="w-full text-base">
        <thead className="bg-zinc-100">
          <tr>
            <th className="px-6 py-5 text-start font-bold text-zinc-600">
              {t("اسم النوع")}
            </th>

            <th className="px-6 py-5 text-center font-bold text-zinc-600">
              {t("الإجراءات")}
            </th>
          </tr>
        </thead>

        <tbody>
          {items.length === 0 ? (
            <tr>
              <td
                colSpan={2}
                className="py-20 text-center text-zinc-500 font-semibold text-lg"
              >
                {t("لا توجد أنواع حالياً")}
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <CategoryItemRow
                key={item.id}
                item={item}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default CategoryItemsTable;