import React, { useState } from "react";
import AdminSettings from "../../components/settings/AdminSettings";
import SiteSettings from "../../components/settings/SiteSettings";
import Users from "./Users";
import { Globe, UserCheck, Users as UsersIcon } from "lucide-react";
import { COFFEE } from "../../constants/constants";

function Settings() {
  const [activeTab, setActiveTab] = useState("site");

  return (
    <div className="p-8">
      {/* Tabs */}
      <div className="flex flex-wrap gap-4 mb-8 border-b border-stone-200 pb-4" dir="rtl">
        <button
          onClick={() => setActiveTab("site")}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            activeTab === "site"
              ? "bg-[#CC9A3A] text-white shadow-md"
              : "bg-white text-stone-600 hover:bg-stone-50 border border-stone-200"
          }`}
        >
          <Globe size={18} />
          إعدادات الموقع ومعلومات التواصل
        </button>

        <button
          onClick={() => setActiveTab("admin")}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            activeTab === "admin"
              ? "bg-[#CC9A3A] text-white shadow-md"
              : "bg-white text-stone-600 hover:bg-stone-50 border border-stone-200"
          }`}
        >
          <UserCheck size={18} />
          بيانات حسابي
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            activeTab === "users"
              ? "bg-[#CC9A3A] text-white shadow-md"
              : "bg-white text-stone-600 hover:bg-stone-50 border border-stone-200"
          }`}
        >
          <UsersIcon size={18} />
          إدارة المستخدمين والمشرفين
        </button>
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