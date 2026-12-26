import React from "react";
import { BarChart3 } from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { t } from "../../i18n";

function StatisticsHeader() {
  return (
    <div className="mb-10">

      <div className="flex items-center gap-3 mb-2">

        <BarChart3
          size={34}
          style={{ color: COFFEE.gold }}
        />

        <h1
          className="text-4xl font-extrabold"
          style={{ color: COFFEE.dark }}
        >
          {t("إحصائيات الموقع")}
        </h1>

      </div>

      <p className="text-zinc-500 text-lg">
        {t("متابعة أداء الموقع وتحليل العقارات والحجوزات بشكل شامل.")}
      </p>

    </div>
  );
}

export default StatisticsHeader;