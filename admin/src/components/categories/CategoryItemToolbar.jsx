import React from "react";
import { Search } from "lucide-react";
import { t } from "../../i18n";

function CategoryItemToolbar({
  search,
  setSearch,
}) {
  return (
    <div
      className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 mb-10"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-zinc-800">
          {t("البحث")}
        </h2>

        <Search
          size={30}
          className="text-teal-700"
        />
      </div>

      <div className="relative">
        <Search
          size={22}
          className="absolute start-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("ابحث باسم النوع...")}
          className="w-full rounded-xl border border-zinc-300 ps-12 pe-4 py-4 outline-none focus:ring-2 focus:ring-teal-200"
        />
      </div>
    </div>
  );
}

export default CategoryItemToolbar;