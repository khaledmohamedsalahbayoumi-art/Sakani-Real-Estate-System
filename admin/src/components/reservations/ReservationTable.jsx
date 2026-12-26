import React from "react";
import ReservationRow from "./ReservationRow";
import { t } from "../../i18n";

function ReservationTable({
  reservations = [],
  onView,
  onDelete,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] text-base table-fixed">

          <colgroup>
            <col className="w-[110px]" />
            <col className="w-[220px]" />
            <col className="w-[170px]" />
            <col className="w-[160px]" />
            <col className="w-[150px]" />
            <col className="w-[170px]" />
            <col className="w-[170px]" />
            <col className="w-[120px]" />
          </colgroup>

          <thead className="bg-zinc-100">
            <tr>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("الصورة")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("العقار")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("العميل")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("الهاتف")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("الحالة")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("تاريخ الطلب")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("آخر تحديث")}
              </th>

              <th className="px-4 py-5 text-center font-bold text-zinc-600">
                {t("الإجراءات")}
              </th>

            </tr>
          </thead>

          <tbody>

            {reservations.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-20 text-center text-zinc-500 font-semibold text-lg"
                >
                  {t("لا توجد طلبات حجز حالياً")}
                </td>
              </tr>
            ) : (
              reservations.map((reservation) => (
                <ReservationRow
                  key={reservation.id}
                  reservation={reservation}
                  onView={onView}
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

export default ReservationTable;