import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { t } from "../../i18n";

const MONTH_NAMES = {
  "01": t("يناير"), "02": t("فبراير"), "03": t("مارس"), "04": t("أبريل"),
  "05": t("مايو"), "06": t("يونيو"), "07": t("يوليو"), "08": t("أغسطس"),
  "09": t("سبتمبر"), "10": t("أكتوبر"), "11": t("نوفمبر"), "12": t("ديسمبر"),
};

const PIE_COLORS = ["#115E59", "#5EAAA3", "#D4D4D8", "#6B4F3B", "#71717A", "#D4D4D8"];

function formatMonth(monthStr) {
  if (!monthStr) return "";
  const [, month] = monthStr.split("-");
  return MONTH_NAMES[month] || monthStr;
}

function Charts({ monthlyStats = [], categoryDistribution = [], loading = false, showReservations = true }) {
  const chartData = monthlyStats.map((item) => ({
    ...item,
    monthLabel: formatMonth(item.month),
  }));

  const hasMonthlyData = chartData.some(
    (item) => item.properties > 0 || item.reservations > 0
  );

  const hasCategoryData = categoryDistribution.length > 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">

      <h2 className="text-xl font-bold mb-6">
        {t("إحصائيات الموقع")}
      </h2>

      {loading ? (
        <div className="h-80 flex items-center justify-center text-zinc-500">
          {t("جاري تحميل الإحصائيات...")}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* نمو العقارات وطلبات الحجز */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-500 mb-4">
              {t("العقارات وطلبات الحجز (آخر 6 شهور)")}
            </h3>

            {hasMonthlyData ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECECEA" />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="properties"
                    name={t("العقارات")}
                    stroke="#115E59"
                    strokeWidth={2}
                  />
                  {showReservations && <Line
                    type="monotone"
                    dataKey="reservations"
                    name={t("طلبات الحجز")}
                    stroke="#5EAAA3"
                    strokeWidth={2}
                  />}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-72 flex items-center justify-center text-zinc-500 text-sm">
                {t("لا توجد بيانات كافية بعد")}
              </div>
            )}
          </div>

          {/* توزيع العقارات حسب القسم */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-500 mb-4">
              {t("توزيع العقارات حسب القسم")}
            </h3>

            {hasCategoryData ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-72 flex items-center justify-center text-zinc-500 text-sm">
                {t("لا توجد عقارات مضافة بعد")}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}

export default Charts;