import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  UserCircle2,
  CalendarCheck,
  ShoppingBag,
  KeyRound,
  MessageSquare,
  CheckCheck,
  Clock,
  
  ChevronLeft,
  Inbox,
  Phone,
  HousePlus,
  Menu,
} from "lucide-react";

import { COFFEE } from "../../constants/constants";
import { getNotifications } from "../../services/dashboardService";
import { getCurrentUser } from "../../services/userService";
import { PERMISSIONS } from "../../constants/permissions";
import { isAdmin, useCan } from "../../hooks/useCurrentUser";
import { locale, t } from "../../i18n";
import LanguageToggle from "../LanguageToggle";

const STORAGE_KEY = "sakani_read_notifications_ids";

function getStoredReadIds() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveStoredReadIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error(t("فشل حفظ الإشعارات المقروءة:"), err);
  }
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return t("الآن");
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    if (diffInMinutes === 1) return t("منذ دقيقة");
    if (diffInMinutes === 2) return t("منذ دقيقتين");
    if (diffInMinutes <= 10) return t("منذ {n} دقائق", { n: diffInMinutes });
    return t("منذ {n} دقيقة", { n: diffInMinutes });
  }
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    if (diffInHours === 1) return t("منذ ساعة");
    if (diffInHours === 2) return t("منذ ساعتين");
    if (diffInHours <= 10) return t("منذ {n} ساعات", { n: diffInHours });
    return t("منذ {n} ساعة", { n: diffInHours });
  }
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return t("أمس");
  if (diffInDays === 2) return t("منذ يومين");
  if (diffInDays <= 10) return t("منذ {n} أيام", { n: diffInDays });
  return t("منذ {n} يوم", { n: diffInDays });
}

/** @param {{ onOpenMenu: () => void }} props */
function Topbar({ onOpenMenu }) {
  const navigate = useNavigate();
  const can = useCan();
  const dropdownRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [readIds, setReadIds] = useState(getStoredReadIds);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const cached = sessionStorage.getItem("admin");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const today = new Date().toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // مزامنة بيانات المستخدم الحالي
  useEffect(() => {
    getCurrentUser()
      .then((data) => {
        if (data) {
          setCurrentUser(data);
          sessionStorage.setItem("admin", JSON.stringify(data));
        }
      })
      .catch(() => {});

    const handleUserUpdated = (e) => {
      if (e.detail) {
        setCurrentUser(e.detail);
      }
    };

    window.addEventListener("sakani:user-updated", handleUserUpdated);
    return () => {
      window.removeEventListener("sakani:user-updated", handleUserUpdated);
    };
  }, []);

  // جلب الإشعارات
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getNotifications();
      if (data && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error(t("فشل جلب الإشعارات:"), error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    // استماع للتحديثات أو التنبيهات
    const handleRefresh = () => fetchNotifications();
    window.addEventListener("sakani:refresh-notifications", handleRefresh);

    // تكرار الاستعلام كل 60 ثانية لتحديث أحدث الحجوزات والطلبات
    const interval = setInterval(fetchNotifications, 60000);

    return () => {
      window.removeEventListener("sakani:refresh-notifications", handleRefresh);
      clearInterval(interval);
    };
  }, [fetchNotifications]);

  // إغلاق القائمة عند النقر خارجها أو الضغط على Esc
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // حساب الإشعارات غير المقروءة
  const isItemUnread = useCallback(
    (item) => {
      if (readIds.includes(item.id)) return false;
      return item.status === "pending" || item.status === "new";
    },
    [readIds]
  );

  const unreadCount = useMemo(() => {
    return notifications.filter(isItemUnread).length;
  }, [notifications, isItemUnread]);

  // تحديد الكل كمقروء
  const handleMarkAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    const updated = Array.from(new Set([...readIds, ...allIds]));
    setReadIds(updated);
    saveStoredReadIds(updated);
  };

  // النقر على إشعار محدد
  const handleNotificationClick = (item) => {
    if (!readIds.includes(item.id)) {
      const updated = [...readIds, item.id];
      setReadIds(updated);
      saveStoredReadIds(updated);
    }
    setIsOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  // تصفية الإشعارات حسب التبويب
  const filteredNotifications = useMemo(() => {
    if (activeFilter === "reservations") {
      return notifications.filter((n) => n.category === "reservation");
    }
    if (activeFilter === "needs") {
      return notifications.filter(
        (n) => n.category === "need_buy" || n.category === "need_rent"
      );
    }
    if (activeFilter === "messages") {
      return notifications.filter((n) => n.category === "contact");
    }
    return notifications;
  }, [notifications, activeFilter]);

  // تجهيز أيقونة الإشعار واللون حسب نوعه
  const renderItemMeta = (item) => {
    switch (item.category) {
      case "reservation":
        return {
          icon: <CalendarCheck size={18} className="text-amber-700" />,
          bg: "bg-amber-50 border-amber-200/70",
          tag: t("حجز عقار"),
          tagColor: "bg-amber-100 text-amber-800",
        };
      case "need_buy":
        return {
          icon: <ShoppingBag size={18} className="text-emerald-700" />,
          bg: "bg-emerald-50 border-emerald-200/70",
          tag: t("طلب شراء"),
          tagColor: "bg-emerald-100 text-emerald-800",
        };
      case "need_rent":
        return {
          icon: <KeyRound size={18} className="text-blue-700" />,
          bg: "bg-blue-50 border-blue-200/70",
          tag: t("طلب إيجار"),
          tagColor: "bg-blue-100 text-blue-800",
        };
      case "offer":
        return {
          icon: <HousePlus size={18} className="text-teal-700" />,
          bg: "bg-teal-50 border-teal-200/70",
          tag: t("عقار معروض"),
          tagColor: "bg-teal-100 text-teal-800",
        };
      case "contact":
      default:
        return {
          icon: <MessageSquare size={18} className="text-purple-700" />,
          bg: "bg-purple-50 border-purple-200/70",
          tag: t("رسالة تواصل"),
          tagColor: "bg-purple-100 text-purple-800",
        };
    }
  };

  return (
    <header
      className="bg-white border-b border-zinc-200 flex items-center justify-between flex-wrap gap-4 relative z-30 px-4 py-4 sm:px-8 sm:py-5"
    >
      {/* يمين: الترحيب والتاريخ */}
      <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label={t("القائمة")}
        className="w-11 h-11 rounded-xl border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 lg:hidden"
      >
        <Menu size={22} />
      </button>
      <div className="flex flex-col gap-1.5" style={{ paddingInlineStart: "4px" }}>
        <h1
          className="text-2xl font-extrabold leading-relaxed"
          style={{ color: COFFEE.dark }}
        >
          {t("لوحة التحكم")}
        </h1>

        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <CalendarDays size={16} className="shrink-0" />
          <span>{today}</span>
        </div>
      </div>
      </div>

      {/* شمال: الإشعارات وبيانات الأدمن */}
      <div className="flex items-center gap-3 sm:gap-6">
        <LanguageToggle className="h-10 px-4 rounded-full border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-100" />
        {/* زر وقائمة الإشعارات */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={t("قائمة الإشعارات")}
            className={`relative w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
              isOpen
                ? "bg-teal-50 ring-2 ring-teal-400 text-teal-900 shadow-sm"
                : "hover:bg-zinc-100 text-zinc-700"
            }`}
          >
            <Bell size={21} />

            {/* شارة عدد الإشعارات غير المقروءة */}
            {unreadCount > 0 ? (
              <span
                className="absolute -top-1 -start-1 min-w-[20px] h-5 px-1 bg-red-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-md ring-2 ring-white animate-pulse"
              >
                {unreadCount > 99 ? "+99" : unreadCount}
              </span>
            ) : (
              <span
                className="absolute top-2.5 start-2.5 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                style={{ backgroundColor: COFFEE.gold }}
              />
            )}
          </button>

          {/* القائمة المنسدلة للإشعارات */}
          {isOpen && (
            <div
              className="fixed inset-x-3 top-24 sm:absolute sm:inset-x-auto sm:top-auto sm:end-0 sm:mt-3 sm:w-[410px] bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150"
              style={{ maxHeight: "580px" }}
            >
              {/* رأس القائمة */}
              <div className="p-4 border-b border-zinc-100 bg-gradient-to-r from-zinc-50 to-teal-50/40">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <h3
                      className="font-bold text-base"
                      style={{ color: COFFEE.dark }}
                    >
                      {t("الإشعارات")}
                    </h3>
                    {unreadCount > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-teal-500 text-white">
                        {unreadCount} {t("جديدة")}
                      </span>
                    )}
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-teal-800 transition font-medium"
                      title={t("تعليم الكل كمقروء")}
                    >
                      <CheckCheck size={15} />
                      <span>{t("تحديد الكل كمقروء")}</span>
                    </button>
                  )}
                </div>

                {/* أزرار الفلترة السريعة */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveFilter("all")}
                    className={`px-3 py-1 rounded-lg font-medium transition whitespace-nowrap ${
                      activeFilter === "all"
                        ? "bg-zinc-900 text-white shadow-sm"
                        : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                    }`}
                  >
                    {t("الكل (")}{notifications.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFilter("reservations")}
                    className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap ${
                      activeFilter === "reservations"
                        ? "bg-teal-600 text-white shadow-sm"
                        : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                    }`}
                  >
                    {t("حجوزات")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFilter("needs")}
                    className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap ${
                      activeFilter === "needs"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                    }`}
                  >
                    {t("طلبات شراء/إيجار")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFilter("messages")}
                    className={`px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap ${
                      activeFilter === "messages"
                        ? "bg-purple-600 text-white shadow-sm"
                        : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                    }`}
                  >
                    {t("رسائل")}
                  </button>
                </div>
              </div>

              {/* قائمة العناصر */}
              <div
                className="overflow-y-auto divide-y divide-zinc-100"
                style={{ maxHeight: "390px" }}
              >
                {loading && notifications.length === 0 ? (
                  <div className="py-12 text-center text-zinc-500 text-sm">
                    {t("جاري تحميل الإشعارات...")}
                  </div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500">
                      <Inbox size={26} />
                    </div>
                    <p className="text-sm font-bold text-zinc-700">
                      {t("لا توجد إشعارات في هذا القسم")}
                    </p>
                    <p className="text-xs text-zinc-500 max-w-xs">
                      {t("عند وصول حجز جديد، طلب شراء، طلب إيجار أو رسالة تواصل ستظهر لك هنا مباشرة.")}
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((item) => {
                    const unread = isItemUnread(item);
                    const meta = renderItemMeta(item);

                    return (
                      <div
                        key={item.id}
                        onClick={() => handleNotificationClick(item)}
                        className={`p-3.5 flex items-start gap-3 cursor-pointer transition-all duration-150 ${
                          unread
                            ? "bg-teal-50/40 hover:bg-teal-50/80"
                            : "bg-white hover:bg-zinc-50"
                        }`}
                      >
                        {/* أيقونة النوع */}
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${meta.bg}`}
                        >
                          {meta.icon}
                        </div>

                        {/* محتوى الإشعار */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${meta.tagColor}`}
                              >
                                {meta.tag}
                              </span>
                              <span className="text-xs font-bold text-zinc-900 truncate max-w-[150px]">
                                {item.client_name || t("عميل")}
                              </span>
                            </div>

                            <span className="text-[11px] text-zinc-600 flex items-center gap-1 shrink-0 font-medium">
                              <Clock size={12} />
                              {formatRelativeTime(item.created_at)}
                            </span>
                          </div>

                          {/* عنوان / تفاصيل العقار أو الطلب */}
                          <p className="text-xs text-zinc-700 font-semibold line-clamp-2 leading-relaxed">
                            {item.subtitle || item.title}
                          </p>

                          {/* رقم الهاتف إذا توفر */}
                          {item.phone && (
                            <div className="flex items-center gap-1 mt-1 text-[11px] text-zinc-500 font-mono" dir="ltr">
                              <span>{item.phone}</span>
                              <Phone size={11} className="text-zinc-600" />
                            </div>
                          )}
                        </div>

                        {/* نقطة الإشعار غير المقروء */}
                        {unread && (
                          <div className="shrink-0 pt-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 ring-2 ring-teal-200 block" />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* أسفل القائمة: روابط سريعة */}
              <div className="p-3 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between text-xs">
                {can(PERMISSIONS.reservationsManage) && <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/dashboard/reservations");
                  }}
                  className="flex items-center gap-1 text-zinc-600 hover:text-teal-800 font-bold transition"
                >
                  <span>{t("عرض كل الحجوزات")}</span>
                  <ChevronLeft size={14} className="ltr:-scale-x-100" />
                </button>}

                {can(PERMISSIONS.needsManage) && <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/dashboard/need-requests");
                  }}
                  className="flex items-center gap-1 text-zinc-600 hover:text-teal-800 font-bold transition"
                >
                  <span>{t("طلبات محتاج إيه؟")}</span>
                  <ChevronLeft size={14} className="ltr:-scale-x-100" />
                </button>}
              </div>
            </div>
          )}
        </div>

        {/* فاصل */}
        <div className="w-px h-9 bg-zinc-200 shrink-0" />

        {/* بيانات المستخدم / الأدمن */}
        <div
          onClick={() => navigate(isAdmin(currentUser) ? "/dashboard/users" : "/dashboard/settings")}
          className="flex items-center gap-3 cursor-pointer p-1.5 -m-1.5 rounded-2xl hover:bg-zinc-50 transition"
          title={isAdmin(currentUser) ? t("إدارة المستخدمين") : t("بيانات حسابي")}
        >
          <div className="relative">
            <UserCircle2
              size={42}
              className="shrink-0"
              style={{ color: COFFEE.gold }}
            />
            <span className="absolute bottom-0 start-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
          </div>

          <div className="text-start leading-tight">
            <h3 className="font-bold text-base" style={{ color: COFFEE.dark }}>
              {currentUser?.username || "Admin"}
            </h3>

            <p className="text-xs text-zinc-500 mt-0.5 font-medium">
              {currentUser?.position
                ? currentUser.position
                : currentUser?.role === "admin"
                ? t("مدير النظام")
                : currentUser?.role === "moderator"
                ? t("مشرف")
                : currentUser?.role || t("مستخدم")}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;