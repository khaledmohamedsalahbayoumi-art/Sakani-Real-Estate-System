import { stageOf } from "../../constants/leadStages";
import { t } from "../../i18n";

function RecentReservations({ reservations = [], loading = false }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">

      <h2 className="text-xl font-bold mb-6">
        {t("آخر طلبات الحجز")}
      </h2>

      {loading ? (
        <div className="text-zinc-500 text-center py-12">
          {t("جاري التحميل...")}
        </div>
      ) : reservations.length === 0 ? (
        <div className="text-zinc-500 text-center py-12">
          {t("لا توجد طلبات حالياً")}
        </div>
      ) : (
        <div className="space-y-3">
          {reservations.map((reservation) => (
            <div
              key={reservation.id}
              className="flex items-center justify-between border-b pb-3 last:border-none"
            >
              <span className="font-medium text-zinc-700">
                {reservation.name || reservation.customer_name || `${t("طلب #")}${reservation.id}`}
              </span>

              {reservation.status && (
                <span className="text-zinc-500 text-sm">
                  {stageOf(reservation.status).label}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default RecentReservations;