import NeedRequestRow from "./NeedRequestRow";
import { t } from "../../../i18n";

function NeedRequestTable({
  requests = [],
  onView,
  onDelete,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden"
    >
      <div className="overflow-x-auto">

        <table className="stack-table w-full min-w-[1200px] text-base table-fixed">

          <colgroup>
            <col className="w-[170px]" />
            <col className="w-[170px]" />
            <col className="w-[140px]" />
            <col className="w-[180px]" />
            <col className="w-[170px]" />
            <col className="w-[170px]" />
            <col className="w-[170px]" />
            <col className="w-[170px]" />
            <col className="w-[120px]" />
          </colgroup>

          <thead className="bg-zinc-100">
            <tr>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("العميل")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("الهاتف")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("نوع الطلب")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("المنطقة")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("الميزانية")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("الحالة")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("المسؤول")}
              </th>

              <th className="px-4 py-5 text-start font-bold text-zinc-600">
                {t("تاريخ الطلب")}
              </th>

              <th className="px-4 py-5 text-center font-bold text-zinc-600">
                {t("الإجراءات")}
              </th>

            </tr>
          </thead>

          <tbody>

            {requests.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-20 text-center text-zinc-500 font-semibold text-lg"
                >
                  {t("لا توجد طلبات حالياً")}
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <NeedRequestRow
                  key={request.id}
                  request={request}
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

export default NeedRequestTable;