import { useEffect, useState } from "react";

import StatisticsHeader from "../components/statistics/StatisticsHeader";
import StatisticsCards from "../components/statistics/StatisticsCards";
import StatisticsCharts from "../components/statistics/StatisticsCharts";
import StatisticsActivity from "../components/statistics/StatisticsActivity";
import StatisticsSummary from "../components/statistics/StatisticsSummary";
import StatisticsReports from "../components/statistics/StatisticsReports";

import { getStatisticsData } from "../services/statisticsService";
import { t } from "../i18n";

function Statistics() {
  const [cards, setCards] = useState(null);
  const [propertyDistribution, setPropertyDistribution] = useState([]);
  const [reservationStatus, setReservationStatus] = useState([]);
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [reports, setReports] = useState({ topViewed: [], bySource: [], byLocation: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getStatisticsData();

        setCards(data.cards);
        setPropertyDistribution(data.property_distribution || []);
        setReservationStatus(data.reservation_status || []);
        setActivities(data.recent_activity || []);
        setSummary(data.summary);
        setReports({
          topViewed: data.top_viewed || [],
          bySource: data.requests_by_source || [],
          byLocation: data.requests_by_location || [],
        });
      } catch (error) {
        console.error(t("فشل تحميل بيانات الإحصائيات:"), error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="p-8">

      {/* عنوان الصفحة */}
      <StatisticsHeader />

      {/* الكروت */}
      <StatisticsCards cards={cards} loading={loading} />

      {/* الرسوم البيانية */}
      <StatisticsCharts
        propertyDistribution={propertyDistribution}
        reservationStatus={reservationStatus}
        loading={loading}
      />

      {/* آخر نشاط */}
      <StatisticsActivity activities={activities} loading={loading} />

      {/* الملخص والتحليل */}
      <StatisticsSummary summary={summary} loading={loading} />

      {/* تقارير الطلب والمشاهدات */}
      <StatisticsReports {...reports} loading={loading} />

    </div>
  );
}

export default Statistics;