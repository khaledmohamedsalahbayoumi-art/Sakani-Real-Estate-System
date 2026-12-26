import React from "react";
import PropertyRow from "./PropertyRow";
import { t } from "../../i18n";

function PropertyTable({
  properties = [],
  onPreview,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-base table-fixed">
          <colgroup>
            <col className="w-[110px]" />
            <col className="w-[220px]" />
            <col className="w-[100px]" />
            <col className="w-[160px]" />
            <col className="w-[130px]" />
            <col className="w-[140px]" />
            <col className="w-[140px]" />
          </colgroup>

          <thead className="bg-zinc-100">
            <tr>
              <th className="px-4 py-5 text-start font-bold text-zinc-600 whitespace-nowrap">
                {t("الصورة")}
              </th>
              <th className="px-4 py-5 text-start font-bold text-zinc-600 whitespace-nowrap">
                {t("اسم العقار")}
              </th>
              <th className="px-4 py-5 text-start font-bold text-zinc-600 whitespace-nowrap">
                {t("النوع")}
              </th>
              <th className="px-4 py-5 text-start font-bold text-zinc-600 whitespace-nowrap">
                {t("المكان")}
              </th>
              <th className="px-4 py-5 text-start font-bold text-zinc-600 whitespace-nowrap">
                {t("السعر")}
              </th>
              <th className="px-4 py-5 text-start font-bold text-zinc-600 whitespace-nowrap">
                {t("الحالة")}
              </th>
              <th className="px-4 py-5 text-center font-bold text-zinc-600 whitespace-nowrap">
                {t("الإجراءات")}
              </th>
            </tr>
          </thead>

          <tbody>
            {properties.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-20 text-center text-zinc-500 font-semibold text-lg"
                >
                  {t("لا توجد عقارات حالياً")}
                </td>
              </tr>
            ) : (
              properties.map((property) => (
                <PropertyRow
                  key={property.id}
                  property={property}
                  onPreview={onPreview}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusChange={onStatusChange}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PropertyTable;