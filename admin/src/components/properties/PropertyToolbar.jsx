import React from "react";
import { Search, Filter } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

function PropertyToolbar({
  search,
  setSearch,
  type,
  setType,
  status,
  setStatus,
  location,
  setLocation,
 categories = [],
locations = [],
}) {
  const selectClass =
    "w-full rounded-xl border border-zinc-300 px-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white appearance-none cursor-pointer transition";

  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-6 md:p-8 mb-10"
    >
      <div className="flex items-center gap-2 mb-8">
        <Filter size={24} style={{ color: COFFEE.gold }} />
        <h2 className="font-bold text-xl" style={{ color: COFFEE.dark }}>
          {t("البحث والتصفية")}
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-6">
        {/* البحث */}
        <div>
          <label className="block text-base font-bold mb-2.5 text-zinc-600">
            {t("بحث")}
          </label>
          <div className="relative">
            <Search
              size={20}
              className="absolute start-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
            />
            <input
              type="text"
              placeholder={t("ابحث باسم العقار...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 ps-12 pe-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 transition"
            />
          </div>
        </div>

        {/* النوع */}
        <div>
          <label className="block text-base font-bold mb-2.5 text-zinc-600">
            {t("النوع")}
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={selectClass}
          >
           <option value="">{t("كل الأقسام")}</option>
 
            {categories.map((category) => (
              <option
                key={category.id}
                value={category.name}
              >
                {category.name}
              </option>
            ))}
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
            <option value="">{t("الكل")}</option>
            <option value="available">{t("متاح")}</option>
            <option value="reserved">{t("محجوز")}</option>
            <option value="sold">{t("تم البيع")}</option>
            <option value="rented">{t("تم التأجير")}</option>
          </select>
        </div>

        {/* المكان */}
        <div>
          <label className="block text-base font-bold mb-2.5 text-zinc-600">
            {t("المكان")}
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={selectClass}
          >
            <option value="">{t("كل الأماكن")}</option>
           {locations.map((location) => (
              <option
                key={location.id}
                value={location.name}
              >
                {location.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default PropertyToolbar;