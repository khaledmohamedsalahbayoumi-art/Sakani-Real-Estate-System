import { useState } from "react";
import AdminSettings from "../components/settings/AdminSettings";
import SiteSettings from "../components/settings/SiteSettings";
import Users from "./Users";
import { Globe, UserCheck, Users as UsersIcon } from "lucide-react";
import { PERMISSIONS } from "../constants/permissions";
import { isAdmin, useCan, useCurrentUser } from "../hooks/useCurrentUser";
import { t } from "../i18n";

function Settings() {
  const canEditSite = useCan()(PERMISSIONS.settingsManage);
  const canManageUsers = isAdmin(useCurrentUser());
  const [activeTab, setActiveTab] = useState(canEditSite ? "site" : "admin");

  return (
    <div className="p-8">
      {/* Tabs */}
      <div className="flex flex-wrap gap-4 mb-8 border-b border-zinc-200 pb-4">
        {canEditSite && <button
          onClick={() => setActiveTab("site")}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            activeTab === "site"
              ? "bg-[#0F766E] text-white shadow-md"
              : "bg-white text-zinc-600 hover:bg-zinc-50 border border-zinc-200"
          }`}
        >
          <Globe size={18} />
          {t("إعدادات الموقع ومعلومات التواصل")}
        </button>}

        <button
          onClick={() => setActiveTab("admin")}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            activeTab === "admin"
              ? "bg-[#0F766E] text-white shadow-md"
              : "bg-white text-zinc-600 hover:bg-zinc-50 border border-zinc-200"
          }`}
        >
          <UserCheck size={18} />
          {t("بيانات حسابي")}
        </button>

        {canManageUsers && <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            activeTab === "users"
              ? "bg-[#0F766E] text-white shadow-md"
              : "bg-white text-zinc-600 hover:bg-zinc-50 border border-zinc-200"
          }`}
        >
          <UsersIcon size={18} />
          {t("إدارة المستخدمين والمشرفين")}
        </button>}
      </div>

      {/* Content */}
      {activeTab === "site" ? (
        <SiteSettings />
      ) : activeTab === "admin" ? (
        <AdminSettings />
      ) : (
        <Users />
      )}
    </div>
  );
}

export default Settings;