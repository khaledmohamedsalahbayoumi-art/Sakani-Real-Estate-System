import { useState, useEffect, useCallback } from "react";
import {
  Users as UsersIcon,
  UserPlus,
  Shield,
  Edit2,
  Trash2,
  Lock,
  User,
  
  AlertCircle,
  Briefcase,
  X,
  Calendar,
} from "lucide-react";
import Swal from "sweetalert2";
import { COFFEE, MIN_PASSWORD_LENGTH } from "../constants/constants";
import PasswordInput from "../components/PasswordInput";
import UserPermissionsField from "../components/UserPermissionsField";
import { ALL_PERMISSIONS } from "../constants/permissions";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getCurrentUser,
} from "../services/userService";
import { locale, t } from "../i18n";

const POSITION_MAX_LENGTH = 100;

const EMPTY_FORM = {
  username: "",
  position: "",
  password: "",
  confirmPassword: "",
  currentPassword: "",
  role: "moderator",
  permissions: [],
};

function Users() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // جلب المستخدمين والمستخدم الحالي
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [usersData, meData] = await Promise.allSettled([
        getUsers(),
        getCurrentUser(),
      ]);

      if (usersData.status === "fulfilled" && Array.isArray(usersData.value)) {
        setUsers(usersData.value);
      }

      if (meData.status === "fulfilled" && meData.value) {
        setCurrentUser(meData.value);
        sessionStorage.setItem("admin", JSON.stringify(meData.value));
      } else {
        const cached = sessionStorage.getItem("admin");
        if (cached) setCurrentUser(JSON.parse(cached));
      }
    } catch (error) {
      console.error(t("فشل تحميل المستخدمين:"), error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // فتح نافذة الإضافة
  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  // فتح نافذة التعديل
  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({
      ...EMPTY_FORM,
      username: user.username,
      position: user.position || "",
      role: user.role || "moderator",
      permissions: user.permissions || [],
    });
    setFormError("");
    setModalOpen(true);
  };

  // حفظ المستخدم (إضافة أو تعديل)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.username.trim()) {
      setFormError(t("يرجى إدخال اسم المستخدم"));
      return;
    }

    const isSupervisor = formData.role === "moderator";
    if (isSupervisor && formData.permissions.length === 0) {
      setFormError(t("اختار صلاحية واحدة على الأقل للمشرف"));
      return;
    }

    if (!editingUser && !formData.password) {
      setFormError(t("يرجى إدخال كلمة المرور"));
      return;
    }

    if (formData.password && formData.password.length < MIN_PASSWORD_LENGTH) {
      setFormError(t("كلمة المرور يجب ألا تقل عن 6 أحرف"));
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      setFormError(t("كلمتا المرور غير متطابقتين"));
      return;
    }

    const account = {
      username: formData.username.trim(),
      position: formData.position.trim() || null,
      role: formData.role,
      ...(isSupervisor ? { permissions: formData.permissions } : {}),
      current_password: formData.currentPassword,
    };

    setSubmitting(true);
    try {
      if (editingUser) {
        // تحديث
        const payload = { ...account };
        if (formData.password) {
          payload.password = formData.password;
        }

        const res = await updateUser(editingUser.id, payload);

        Swal.fire({
          icon: "success",
          title: t("تم التعديل"),
          text: t("تم تحديث بيانات المستخدم بنجاح."),
          confirmButtonColor: COFFEE.gold,
        });

        // إذا عدل حسابه الحالي
        if (currentUser && currentUser.id === editingUser.id) {
          const updatedMe = { ...currentUser, ...res.user };
          setCurrentUser(updatedMe);
          sessionStorage.setItem("admin", JSON.stringify(updatedMe));
          window.dispatchEvent(
            new CustomEvent("sakani:user-updated", { detail: updatedMe })
          );
        }
      } else {
        // إضافة جديد
        await createUser({ ...account, password: formData.password });

        Swal.fire({
          icon: "success",
          title: t("تمت الإضافة"),
          text: t("تم إنشاء المستخدم الجديد بنجاح ويمكنه الآن تسجيل الدخول."),
          confirmButtonColor: COFFEE.gold,
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (error) {
      console.error(error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.errors?.username?.[0] ||
        t("حدث خطأ أثناء حفظ البيانات.");
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // حذف مستخدم
  const handleDelete = async (user) => {
    if (currentUser && currentUser.id === user.id) {
      Swal.fire({
        icon: "warning",
        title: t("غير مسموح"),
        text: t("لا يمكنك حذف حسابك الحالي أثناء تسجيل الدخول به."),
        confirmButtonColor: COFFEE.gold,
      });
      return;
    }

    const result = await Swal.fire({
      title: t("هل أنت متأكد؟"),
      text: t("سيتم حذف المستخدم \"{name}\" نهائياً ولن يتمكن من الدخول مجدداً!", { name: user.username }),
      icon: "warning",
      input: "password",
      inputLabel: t("كلمة مرور حسابك الحالي (للتأكيد) *"),
      inputAttributes: { autocomplete: "current-password" },
      inputValidator: (value) =>
        value ? undefined : t("اكتب كلمة المرور الحالية لحسابك للتأكيد"),
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("نعم، احذف"),
      cancelButtonText: t("إلغاء"),
    });

    if (result.isConfirmed) {
      try {
        await deleteUser(user.id, result.value);
        Swal.fire({
          icon: "success",
          title: t("تم الحذف"),
          text: t("تم حذف المستخدم بنجاح."),
          confirmButtonColor: COFFEE.gold,
        });
        await loadData();
      } catch (error) {
        console.error(error);
        Swal.fire({
          icon: "error",
          title: t("تعذر الحذف"),
          text:
            error.response?.data?.message || t("حدث خطأ أثناء محاولة الحذف."),
        });
      }
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-900 border border-teal-300/60">
            <Shield size={12} className="text-teal-700" />
            {t("مدير النظام")}
          </span>
        );
      case "moderator":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300/60">
            <Shield size={12} className="text-blue-700" />
            {t("مشرف")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-zinc-100 text-zinc-800 border border-zinc-200">
            <Shield size={12} className="text-zinc-600" />
            {role || t("مستخدم")}
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-8">
      {/* رأس الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: COFFEE.gold }}
            >
              <UsersIcon size={22} />
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold"
              style={{ color: COFFEE.dark }}
            >
              {t("إدارة المستخدمين والمشرفين")}
            </h1>
          </div>
          <p className="text-zinc-500 text-sm">
            {t("إضافة وإدارة حسابات المشرفين والمديرين المخولين بالدخول إلى لوحة التحكم")}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="btn-shimmer flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-transform hover:scale-105"
          style={{ backgroundColor: COFFEE.gold, color: COFFEE.onAccent }}
        >
          <UserPlus size={18} />
          <span>{t("إضافة مستخدم جديد")}</span>
        </button>
      </div>

      {/* بطاقة الجدول */}
      <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden">
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="font-bold text-lg" style={{ color: COFFEE.dark }}>
            {t("قائمة المستخدمين المسجلين (")}{users.length})
          </h2>
          <span className="text-xs text-zinc-500">
            {t("يمكن لكل مستخدم الدخول باسمه المستقل")}
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-zinc-500 font-medium">
            {t("جاري تحميل قائمة المستخدمين...")}
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-zinc-500">
            {t("لا يوجد مستخدمون حالياً")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-start border-collapse">
              <thead>
                <tr className="bg-zinc-50/80 text-zinc-600 text-xs font-extrabold border-b border-zinc-200">
                  <th className="py-4 px-6">{t("المستخدم")}</th>
                  <th className="py-4 px-6">{t("الصلاحية")}</th>
                  <th className="py-4 px-6">{t("تاريخ الإنشاء")}</th>
                  <th className="py-4 px-6 text-center">{t("الإجراءات")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {users.map((user) => {
                  const isMe = currentUser && currentUser.id === user.id;

                  return (
                    <tr
                      key={user.id}
                      className={`transition-colors ${
                        isMe ? "bg-teal-50/30" : "hover:bg-zinc-50/60"
                      }`}
                    >
                      {/* المستخدم */}
                      <td data-label={t("المستخدم")} className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-zinc-700 bg-zinc-100 border border-zinc-200 uppercase"
                          >
                            {user.username.slice(0, 2)}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-zinc-900 text-base">
                                {user.username}
                              </span>
                              {isMe && (
                                <span className="bg-teal-100 text-teal-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-teal-300/50">
                                  {t("أنت (الحساب الحالي)")}
                                </span>
                              )}
                            </div>
                            {user.position && (
                              <span className="block text-xs font-bold text-teal-800">{user.position}</span>
                            )}
                            <span className="text-xs text-zinc-500 font-mono">
                              ID: #{user.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* الصلاحية */}
                      <td data-label={t("الصلاحية")} className="py-4 px-6">
                        {getRoleBadge(user.role)}
                        {user.role === "moderator" && (
                          <span className="block mt-1 text-[11px] text-zinc-500">
                            {t("{n} من {total} صلاحية", { n: user.permissions?.length || 0, total: ALL_PERMISSIONS.length })}
                          </span>
                        )}
                      </td>

                      {/* تاريخ الإنشاء */}
                      <td data-label={t("تاريخ الإنشاء")} className="py-4 px-6 text-zinc-500 text-xs">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Calendar size={14} className="text-zinc-500" />
                          <span>
                            {user.created_at
                              ? new Date(user.created_at).toLocaleDateString(locale, {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "—"}
                          </span>
                        </div>
                      </td>

                      {/* الإجراءات */}
                      <td data-label={t("الإجراءات")} className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {/* زر تعديل */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(user)}
                            className="p-2 text-zinc-600 hover:text-teal-700 hover:bg-teal-50 rounded-xl transition"
                            title={t("تعديل المستخدم")}
                          >
                            <Edit2 size={16} />
                          </button>

                          {/* زر حذف */}
                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            disabled={isMe}
                            className={`p-2 rounded-xl transition ${
                              isMe
                                ? "text-zinc-300 cursor-not-allowed"
                                : "text-zinc-600 hover:text-red-600 hover:bg-red-50"
                            }`}
                            title={
                              isMe
                                ? t("لا يمكنك حذف حسابك الحالي")
                                : t("حذف المستخدم")
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* مودال الإضافة والتعديل */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => !submitting && setModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-zinc-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* رأس المودال */}
            <div className="p-6 bg-zinc-50 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: COFFEE.gold }}
                >
                  {editingUser ? <Edit2 size={18} /> : <UserPlus size={18} />}
                </div>
                <h3
                  className="text-lg font-bold"
                  style={{ color: COFFEE.dark }}
                >
                  {editingUser ? t("تعديل المستخدم ({name})", { name: editingUser.username }) : t("إضافة مستخدم جديد")}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* نموذج البيانات */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* اسم المستخدم */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  {t("اسم المستخدم (Username) *")}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    placeholder={t("مثال: ahmed أو omar")}
                    className="w-full border border-zinc-200 rounded-xl ps-10 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
                  />
                  <User
                    size={16}
                    className="absolute start-3.5 top-3.5 text-zinc-500"
                  />
                </div>
                <span className="text-[11px] text-zinc-500 mt-1 block">
                  {t("الاسم الذي سيستخدمه في تسجيل الدخول وسيظهر في أعلى الصفحة")}
                </span>
              </div>

              {/* المسمى الوظيفي */}
              <div>
                <label htmlFor="user-position" className="block text-xs font-bold text-zinc-700 mb-1.5">
                  {t("المسمى الوظيفي (اختياري)")}
                </label>
                <div className="relative">
                  <input
                    id="user-position"
                    type="text"
                    maxLength={POSITION_MAX_LENGTH}
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder={t("مثال: مسؤول مبيعات")}
                    className="w-full border border-zinc-200 rounded-xl ps-10 pe-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
                  />
                  <Briefcase size={16} className="absolute start-3.5 top-3.5 text-zinc-500" />
                </div>
              </div>

              {/* الصلاحية */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  {t("الصلاحية / الرتبة")}
                </label>
                <select
                  value={formData.role}
                  disabled={!!editingUser && currentUser?.id === editingUser.id}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 bg-white"
                >
                  <option value="admin">{t("مدير النظام (كامل الصلاحيات)")}</option>
                  <option value="moderator">{t("مشرف (تحدد صلاحياته بنفسك)")}</option>
                </select>
                {formData.role === "admin" && (
                  <span className="text-[11px] text-zinc-500 mt-1 block">
                    {t("مدير النظام بيقدر يعمل كل حاجة، ومنها إضافة وحذف المستخدمين.")}
                  </span>
                )}
              </div>

              {formData.role === "moderator" && (
                <UserPermissionsField
                  value={formData.permissions}
                  onChange={(permissions) => setFormData({ ...formData, permissions })}
                />
              )}

              {/* كلمة المرور */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  {editingUser
                    ? t("كلمة المرور الجديدة (اتركها فارغة إذا لم ترد تغييرها)")
                    : t("كلمة المرور *")}
                </label>
                <PasswordInput
                  required={!editingUser}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="******"
                  className="w-full border border-zinc-200 rounded-xl ps-10 pe-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
                >
                  <Lock
                    size={16}
                    className="absolute start-3.5 top-3.5 text-zinc-500"
                  />
                </PasswordInput>
              </div>

              {/* تأكيد كلمة المرور */}
              {formData.password && (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    {t("تأكيد كلمة المرور *")}
                  </label>
                  <PasswordInput
                    required
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="******"
                    className="w-full border border-zinc-200 rounded-xl ps-10 pe-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
                  >
                    <Lock
                      size={16}
                      className="absolute start-3.5 top-3.5 text-zinc-500"
                    />
                  </PasswordInput>
                </div>
              )}

              {/* تأكيد هوية الأدمن الحالي */}
              <div>
                <label htmlFor="current-password" className="block text-xs font-bold text-zinc-700 mb-1.5">
                  {t("كلمة مرور حسابك الحالي (للتأكيد) *")}
                </label>
                <PasswordInput
                  id="current-password"
                  required
                  autoComplete="current-password"
                  value={formData.currentPassword}
                  onChange={(e) =>
                    setFormData({ ...formData, currentPassword: e.target.value })
                  }
                  placeholder="******"
                  className="w-full border border-zinc-200 rounded-xl ps-10 pe-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
                >
                  <Lock
                    size={16}
                    className="absolute start-3.5 top-3.5 text-zinc-500"
                  />
                </PasswordInput>
              </div>

              {/* الأزرار */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 text-sm font-bold transition"
                >
                  {t("إلغاء")}
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition"
                  style={{
                    backgroundColor: COFFEE.gold,
                    color: COFFEE.onAccent,
                  }}
                >
                  {submitting
                    ? t("جاري الحفظ...")
                    : editingUser
                    ? t("حفظ التعديلات")
                    : t("إنشاء المستخدم")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
