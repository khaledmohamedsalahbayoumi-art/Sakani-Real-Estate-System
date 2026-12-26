import React from "react";
import { Search } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

function LocationToolbar({
  search,
  setSearch,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-6 md:p-8 mb-10"
    >
      <div className="flex items-center justify-between mb-6">
        <h2
          className="text-2xl font-bold"
          style={{ color: COFFEE.dark }}
        >
          {t("البحث")}
        </h2>

        <Search
          size={26}
          style={{ color: COFFEE.gold }}
        />
      </div>

      <div className="relative">
        <Search
          size={20}
          className="absolute start-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="text"
          placeholder={t("ابحث باسم المكان...")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-zinc-300 ps-12 pe-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 transition"
        />
      </div>
    </div>
  );
}

export default LocationToolbar;