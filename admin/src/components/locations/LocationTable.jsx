import React from "react";
import LocationRow from "./LocationRow";
import { t } from "../../i18n";

function LocationTable({
  locations = [],
  onEdit,
  onDelete,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-base">
          <thead className="bg-zinc-100">
            <tr>
              <th className="px-6 py-5 text-start font-bold text-zinc-600">
                {t("اسم المكان")}
              </th>

              <th className="px-6 py-5 text-center font-bold text-zinc-600 w-40">
                {t("الإجراءات")}
              </th>
            </tr>
          </thead>

          <tbody>
            {locations.length === 0 ? (
              <tr>
                <td
                  colSpan={2}
                  className="py-20 text-center text-zinc-500 font-semibold text-lg"
                >
                  {t("لا توجد أماكن حالياً")}
                </td>
              </tr>
            ) : (
              locations.map((location) => (
                <LocationRow
                  key={location.id}
                  location={location}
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

export default LocationTable;