import React from "react";
import { Search, Filter } from "lucide-react";
import { COFFEE } from "../../../constants/constants";
import { t } from "../../../i18n";

function NeedRequestToolbar({
  search,
  setSearch,
  status,
  setStatus,
  requestType,
  setRequestType,
}) {
  const selectClass =
    "w-full rounded-xl border border-zinc-300 px-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white appearance-none cursor-pointer transition";

  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-6 md:p-8 mb-10"
    >
      <div className="flex items-center gap-2 mb-8">
        <Filter
          size={24}
          style={{ color: COFFEE.gold }}
        />

        <h2
          className="font-bold text-xl"
          style={{ color: COFFEE.dark }}
        >
          {t("البحث والتصفية")}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* البحث */}
        <div>
          <label className="block text-base font-bold mb-2.5 text-zinc-600">
            {t("بحث")}
          </label>

          <div className="relative">
            <Search
              size={20}
              className="absolute start-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              type="text"
              placeholder={t("ابحث باسم العميل أو رقم الهاتف...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 ps-12 pe-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 transition"
            />
          </div>
        </div>

        {/* نوع الطلب */}
        <div>
          <label className="block text-base font-bold mb-2.5 text-zinc-600">
            {t("نوع الطلب")}
          </label>

          <select
            value={requestType}
            onChange={(e) => setRequestType(e.target.value)}
            className={selectClass}
          >
            <option value="">{t("كل الطلبات")}</option>
            <option value="rent">{t("إيجار")}</option>
            <option value="buy">{t("شراء")}</option>
            <option value="sell">{t("بيع")}</option>
          </select>
        </div>

        {/* الحالة */}
        <div>
          <label className="block text-base font-bold mb-2.5 text-zinc-600">
            {t("الحالة")}
          </label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={selectClass}
          >
            <option value="">{t("كل الحالات")}</option>
            <option value="new">{t("طلب جديد")}</option>
            <option value="contacted">{t("تم التواصل")}</option>
            <option value="completed">{t("تم توفير عقار")}</option>
            <option value="cancelled">{t("ملغي")}</option>
          </select>
        </div>

      </div>
    </div>
  );
}

export default NeedRequestToolbar;