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
import ProtectedRoute from "./components/ProtectedRoute";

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
        <Route path="properties" element={<Properties />} />
        <Route path="locations" element={<Locations />} />
        <Route path="categories" element={<Categories />} />
        <Route path="categories/:id" element={<CategoryDetails />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="statistics" element={<Statistics />} />
        <Route path="site-texts" element={<SiteTexts />} />
        <Route path="settings" element={<Settings />} />
        <Route path="need-requests" element={<NeedRequests />} />
        <Route path="contact-messages" element={<ContactMessages />} />
        <Route path="users" element={<Users />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
