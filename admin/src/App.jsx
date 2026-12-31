import { Navigate, Route, Routes } from "react-router-dom";
import "./styles/global.css";
import "./styles/animations.css";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Properties from "./pages/Properties";
import DashboardLayout from "./pages/DashboardLayout";
import Locations from "./pages/Locations";
import Categories from "./pages/Categories";
import CategoryDetails from "./pages/CategoryDetails";
import Reservations from "./pages/Reservations";
import Statistics from "./pages/Statistics";
import Settings from "./pages/Settings";
import ContactMessages from "./pages/ContactMessages";
import NeedRequests from "./pages/NeedRequests";
import Users from "./pages/Users";
import SiteTexts from "./pages/SiteTexts";
import PropertySubmissions from "./pages/PropertySubmissions";
import ActivityLog from "./pages/ActivityLog";
import ProtectedRoute from "./components/ProtectedRoute";
import RequirePermission from "./components/RequirePermission";
import { PERMISSIONS } from "./constants/permissions";

/** Admin panel: its own app, talking to the same Laravel API as the public site. */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="properties" element={<RequirePermission permission={PERMISSIONS.propertiesManage}><Properties /></RequirePermission>} />
        <Route path="locations" element={<RequirePermission permission={PERMISSIONS.locationsManage}><Locations /></RequirePermission>} />
        <Route path="categories" element={<RequirePermission permission={PERMISSIONS.categoriesManage}><Categories /></RequirePermission>} />
        <Route path="categories/:id" element={<RequirePermission permission={PERMISSIONS.categoriesManage}><CategoryDetails /></RequirePermission>} />
        <Route path="reservations" element={<RequirePermission permission={PERMISSIONS.reservationsManage}><Reservations /></RequirePermission>} />
        <Route path="statistics" element={<RequirePermission permission={PERMISSIONS.statisticsView}><Statistics /></RequirePermission>} />
        <Route path="site-texts" element={<RequirePermission permission={PERMISSIONS.siteTextsManage}><SiteTexts /></RequirePermission>} />
        <Route path="settings" element={<Settings />} />
        <Route path="need-requests" element={<RequirePermission permission={PERMISSIONS.needsManage}><NeedRequests /></RequirePermission>} />
        <Route path="contact-messages" element={<RequirePermission permission={PERMISSIONS.messagesManage}><ContactMessages /></RequirePermission>} />
        <Route path="property-submissions" element={<RequirePermission permission={PERMISSIONS.submissionsManage}><PropertySubmissions /></RequirePermission>} />
        <Route path="activity" element={<RequirePermission adminOnly><ActivityLog /></RequirePermission>} />
        <Route path="users" element={<RequirePermission adminOnly><Users /></RequirePermission>} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
