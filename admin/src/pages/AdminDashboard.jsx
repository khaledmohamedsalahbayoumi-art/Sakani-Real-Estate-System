import { useEffect, useState } from "react";

import {
  Building2,
  ClipboardList,
  FolderTree,
  MapPinned,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import RecentProperties from "../components/dashboard/RecentProperties";
import RecentReservations from "../components/dashboard/RecentReservations";
import Charts from "../components/dashboard/Charts";

import { COFFEE } from "../constants/constants";
import { PERMISSIONS } from "../constants/permissions";
import { useCan } from "../hooks/useCurrentUser";
import { getDashboardData } from "../services/dashboardService";
import { t } from "../i18n";

function AdminDashboard() {
  const canSeeReservations = useCan()(PERMISSIONS.reservationsManage);
  const [counts, setCounts] = useState({
    properties: 0,
    reservations: 0,
    categories: 0,
    locations: 0,
  });

  const [recentProperties, setRecentProperties] = useState([]);
  const [recentReservations, setRecentReservations] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDashboardData();

        setCounts(data.counts);
        setRecentProperties(data.recent_properties || []);
        setRecentReservations(data.recent_reservations || []);
        setMonthlyStats(data.monthly_stats || []);
        setCategoryDistribution(data.category_distribution || []);
      } catch (error) {
        console.error(t("فشل تحميل بيانات لوحة التحكم:"), error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div style={{ padding: "32px" }}>

      {/* عنوان الصفحة */}
      <div className="mb-8" style={{ paddingInlineStart: "4px" }}>

        <h1
          className="text-4xl font-extrabold leading-relaxed"
          style={{ color: COFFEE.dark }}
        >
          {t("مرحباً بك في لوحة التحكم 👋")}
        </h1>

        <p className="text-zinc-500 mt-2">
          {t("إليك ملخص سريع لحالة الموقع.")}
        </p>

      </div>

      {/* الإحصائيات */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">

        <StatCard
          title={t("عدد العقارات")}
          value={loading ? "..." : counts.properties}
          icon={Building2}
        />

        {canSeeReservations && <StatCard
          title={t("طلبات الحجز")}
          value={loading ? "..." : counts.reservations}
          icon={ClipboardList}
        />}

        <StatCard
          title={t("الأقسام")}
          value={loading ? "..." : counts.categories}
          icon={FolderTree}
        />

        <StatCard
          title={t("الأماكن")}
          value={loading ? "..." : counts.locations}
          icon={MapPinned}
        />

      </div>

      {/* آخر البيانات */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

        <RecentProperties properties={recentProperties} loading={loading} />

        {canSeeReservations && <RecentReservations reservations={recentReservations} loading={loading} />}

      </div>

      {/* الرسم البياني */}

      <Charts
        monthlyStats={monthlyStats}
        categoryDistribution={categoryDistribution}
        showReservations={canSeeReservations}
        loading={loading}
      />

    </div>
  );
}

export default AdminDashboard;