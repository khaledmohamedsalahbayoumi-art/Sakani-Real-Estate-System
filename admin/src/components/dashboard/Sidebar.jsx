import { NavLink } from "react-router-dom";
import { logout } from "../../services/authService";
import {
  LayoutDashboard,
  Building2,
  FolderTree,
  MapPinned,
  ClipboardList,
  HelpCircle,
  MessageSquare,
  BarChart3,
  Settings,
  Users,
  LogOut,
  ExternalLink,
  Type,
  HousePlus,
  History,
  X,
} from "lucide-react";
import { COFFEE } from "../../constants/constants";
import { PERMISSIONS } from "../../constants/permissions";
import { isAdmin, useCan, useCurrentUser } from "../../hooks/useCurrentUser";
import { t } from "../../i18n";

/** Public site this panel manages (same Laravel API). */
const SITE_URL = import.meta.env.VITE_SITE_URL || "http://localhost:5173";

const menuItems = [
  {
    title: t("الرئيسية"),
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    title: t("إدارة العقارات"),
    icon: Building2,
    path: "/dashboard/properties",
    permission: PERMISSIONS.propertiesManage,
  },
  {
    title: t("إدارة الأقسام"),
    icon: FolderTree,
    path: "/dashboard/categories",
    permission: PERMISSIONS.categoriesManage,
  },
  {
    title: t("إدارة الأماكن"),
    icon: MapPinned,
    path: "/dashboard/locations",
    permission: PERMISSIONS.locationsManage,
  },
  {
    title: t("طلبات الحجز"),
    icon: ClipboardList,
    path: "/dashboard/reservations",
    permission: PERMISSIONS.reservationsManage,
  },
  {
    title: t("طلبات محتاج إيه؟"),
    icon: HelpCircle,
    path: "/dashboard/need-requests",
    permission: PERMISSIONS.needsManage,
  },
  {
    title: t("عقارات معروضة من أصحابها"),
    icon: HousePlus,
    path: "/dashboard/property-submissions",
    permission: PERMISSIONS.submissionsManage,
  },
  {
    title: t("رسائل التواصل"),
    icon: MessageSquare,
    path: "/dashboard/contact-messages",
    permission: PERMISSIONS.messagesManage,
  },

  {
    title: t("الإحصائيات"),
    icon: BarChart3,
    path: "/dashboard/statistics",
    permission: PERMISSIONS.statisticsView,
  },
  {
    title: t("إدارة المستخدمين"),
    icon: Users,
    path: "/dashboard/users",
    adminOnly: true,
  },
  {
    title: t("سجل النشاط"),
    icon: History,
    path: "/dashboard/activity",
    adminOnly: true,
  },
  {
    title: t("نصوص الموقع"),
    icon: Type,
    path: "/dashboard/site-texts",
    permission: PERMISSIONS.siteTextsManage,
  },
  {
    title: t("الإعدادات"),
    icon: Settings,
    path: "/dashboard/settings",
  },
];

/** Always there from lg up; a drawer on smaller screens. @param {{ open: boolean, onClose: () => void }} props */
function Sidebar({ open, onClose }) {
  const can = useCan();
  const user = useCurrentUser();
  const visibleItems = menuItems.filter((item) =>
    item.adminOnly ? isAdmin(user) : can(item.permission)
  );

  return (
    <aside
      className={`w-72 shrink-0 flex-col border-e shadow-lg fixed inset-y-0 start-0 z-50 lg:static lg:z-auto lg:flex lg:min-h-screen ${open ? "flex" : "hidden"}`}
      style={{
        backgroundColor: COFFEE.darkest,
        borderColor: "#2B3036",
      }}
    >
      {/* Logo */}
      <div
        className="relative border-b border-white/10"
        style={{ paddingInlineStart: "28px", paddingInlineEnd: "28px", paddingTop: "32px", paddingBottom: "32px" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("إغلاق")}
          className="absolute top-6 end-4 w-11 h-11 rounded-xl flex items-center justify-center text-white/80 hover:bg-white/10 lg:hidden"
        >
          <X size={22} />
        </button>
        <h1
          className="text-2xl font-extrabold leading-relaxed"
          style={{ color: COFFEE.goldLight }}
        >
          {t("سكني")}
        </h1>

        <p className="text-sm text-white/50 mt-1.5">
          {t("لوحة تحكم الأدمن")}
        </p>
      </div>

      {/* Menu */}
      <nav
        className="flex-1 space-y-2 overflow-y-auto"
        style={{ paddingTop: "24px", paddingBottom: "24px", paddingInlineStart: "16px", paddingInlineEnd: "16px" }}
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-xl text-base font-semibold transition-all duration-200 ${
                  isActive
                    ? "font-bold shadow-md"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
              style={({ isActive }) => ({
                paddingInlineStart: "20px",
                paddingInlineEnd: "20px",
                paddingTop: "14px",
                paddingBottom: "14px",
                ...(isActive ? { backgroundColor: COFFEE.gold, color: COFFEE.onAccent } : {}),
              })}
            >
              <Icon size={22} className="shrink-0" />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div
        className="border-t border-white/10 space-y-2"
        style={{ padding: "16px" }}
      >
        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 rounded-xl text-sm font-bold text-white/80 border border-white/15 transition-all hover:bg-white/10 hover:text-white"
          style={{ paddingTop: "11px", paddingBottom: "11px" }}
        >
          <ExternalLink size={17} className="shrink-0" />
          {t("عرض الموقع")}
        </a>
        <button
  onClick={async () => {

    try {

      await logout();

    } catch (error) {

      console.log(error);

    } finally {

      sessionStorage.clear();

      window.location.href = "/login";

    }

  }}
          className="w-full flex items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all hover:opacity-90"
          style={{
            backgroundColor: COFFEE.gold,
            color: COFFEE.onAccent,
            paddingTop: "12px",
            paddingBottom: "12px",
          }}
        >
          <LogOut size={18} className="shrink-0" />
          {t("تسجيل الخروج")}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;