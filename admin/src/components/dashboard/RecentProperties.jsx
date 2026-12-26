import React from "react";
import { t } from "../../i18n";

function RecentProperties({ properties = [], loading = false }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">

      <h2 className="text-xl font-bold mb-6">
        {t("آخر العقارات المضافة")}
      </h2>

      {loading ? (
        <div className="text-zinc-500 text-center py-12">
          {t("جاري التحميل...")}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-zinc-500 text-center py-12">
          {t("لا توجد بيانات حالياً")}
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((property) => (
            <div
              key={property.id}
              className="flex items-center justify-between border-b pb-3 last:border-none"
            >
              <span className="font-medium text-zinc-700">
                {property.title || property.name || `${t("عقار #")}${property.id}`}
              </span>

              {property.price && (
                <span className="text-zinc-500 text-sm">
                  {property.price} {t("جنيه")}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default RecentProperties;