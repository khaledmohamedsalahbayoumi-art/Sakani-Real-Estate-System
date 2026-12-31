import { Search, Filter } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import LeadFilters from "../leads/LeadFilters";
import { t } from "../../i18n";

function ReservationToolbar({
  search,
  setSearch,
  filters,
  setFilters,
  assignees,
}) {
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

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
              placeholder={t("ابحث باسم العميل أو رقم الهاتف أو العقار أو كوده...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 ps-12 pe-4 py-3.5 text-base outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 transition"
            />
          </div>
        </div>

        <LeadFilters filters={filters} onChange={setFilters} assignees={assignees} />

      </div>
    </div>
  );
}

export default ReservationToolbar;