import React, { useState, useEffect, useCallback } from "react";
import {
  Users as UsersIcon,
  UserPlus,
  Shield,
  Edit2,
  Trash2,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  X,
  Calendar,
} from "lucide-react";
import Swal from "sweetalert2";
import { COFFEE } from "../../constants/constants";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getCurrentUser,
} from "../../services/userService";

function Users() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    role: "admin",
  });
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
      console.error("فشل تحميل المستخدمين:", error);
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
    setFormData({
      username: "",
      password: "",
      confirmPassword: "",
      role: "admin",
    });
    setFormError("");
    setModalOpen(true);
  };

  // فتح نافذة التعديل
  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: "",
      confirmPassword: "",
      role: user.role || "admin",
    });
    setFormError("");
    setModalOpen(true);
  };

  // حفظ المستخدم (إضافة أو تعديل)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.username.trim()) {
      setFormError("يرجى إدخال اسم المستخدم");
      return;
    }

    if (!editingUser && !formData.password) {
      setFormError("يرجى إدخال كلمة المرور");
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setFormError("كلمة المرور يجب ألا تقل عن 6 أحرف");
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      setFormError("كلمتا المرور غير متطابقتين");
      return;
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        // تحديث
        const payload = {
          username: formData.username.trim(),
          role: formData.role,
        };
        if (formData.password) {
          payload.password = formData.password;
        }

        const res = await updateUser(editingUser.id, payload);

        Swal.fire({
          icon: "success",
          title: "تم التعديل",
          text: "تم تحديث بيانات المستخدم بنجاح.",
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
        await createUser({
          username: formData.username.trim(),
          password: formData.password,
          role: formData.role,
        });

        Swal.fire({
          icon: "success",
          title: "تمت الإضافة",
          text: "تم إنشاء المستخدم الجديد بنجاح ويمكنه الآن تسجيل الدخول.",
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
        "حدث خطأ أثناء حفظ البيانات.";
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
        title: "غير مسموح",
        text: "لا يمكنك حذف حسابك الحالي أثناء تسجيل الدخول به.",
        confirmButtonColor: COFFEE.gold,
      });
      return;
    }

    const result = await Swal.fire({
      title: "هل أنت متأكد؟",
      text: `سيتم حذف المستخدم "${user.username}" نهائياً ولن يتمكن من الدخول مجدداً!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    });

    if (result.isConfirmed) {
      try {
        await deleteUser(user.id);
        Swal.fire({
          icon: "success",
          title: "تم الحذف",
          text: "تم حذف المستخدم بنجاح.",
          confirmButtonColor: COFFEE.gold,
        });
        await loadData();
      } catch (error) {
        console.error(error);
        Swal.fire({
          icon: "error",
          title: "تعذر الحذف",
          text:
            error.response?.data?.message || "حدث خطأ أثناء محاولة الحذف.",
        });
      }
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300/60">
            <Shield size={12} className="text-amber-700" />
            مدير النظام
          </span>
        );
      case "moderator":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300/60">
            <Shield size={12} className="text-blue-700" />
            مشرف
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-stone-100 text-stone-800 border border-stone-200">
            <Shield size={12} className="text-stone-600" />
            {role || "مستخدم"}
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-8" dir="rtl">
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
              إدارة المستخدمين والمشرفين
            </h1>
          </div>
          <p className="text-stone-500 text-sm">
            إضافة وإدارة حسابات المشرفين والمديرين المخولين بالدخول إلى لوحة التحكم
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="btn-shimmer flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-transform hover:scale-105"
          style={{ backgroundColor: COFFEE.gold, color: COFFEE.darkest }}
        >
          <UserPlus size={18} />
          <span>إضافة مستخدم جديد</span>
        </button>
      </div>

      {/* بطاقة الجدول */}
      <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-bold text-lg" style={{ color: COFFEE.dark }}>
            قائمة المستخدمين المسجلين ({users.length})
          </h2>
          <span className="text-xs text-stone-500">
            يمكن لكل مستخدم الدخول باسمه المستقل
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-stone-400 font-medium">
            جاري تحميل قائمة المستخدمين...
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-stone-400">
            لا يوجد مستخدمون حالياً
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-stone-50/80 text-stone-600 text-xs font-extrabold border-b border-stone-200">
                  <th className="py-4 px-6">المستخدم</th>
                  <th className="py-4 px-6">الصلاحية</th>
                  <th className="py-4 px-6">تاريخ الإنشاء</th>
                  <th className="py-4 px-6 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {users.map((user) => {
                  const isMe = currentUser && currentUser.id === user.id;

                  return (
                    <tr
                      key={user.id}
                      className={`transition-colors ${
                        isMe ? "bg-amber-50/30" : "hover:bg-stone-50/60"
                      }`}
                    >
                      {/* المستخدم */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-stone-700 bg-stone-100 border border-stone-200 uppercase"
                          >
                            {user.username.slice(0, 2)}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-stone-900 text-base">
                                {user.username}
                              </span>
                              {isMe && (
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-300/50">
                                  أنت (الحساب الحالي)
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-stone-400 font-mono">
                              ID: #{user.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* الصلاحية */}
                      <td className="py-4 px-6">{getRoleBadge(user.role)}</td>

                      {/* تاريخ الإنشاء */}
                      <td className="py-4 px-6 text-stone-500 text-xs">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Calendar size={14} className="text-stone-400" />
                          <span>
                            {user.created_at
                              ? new Date(user.created_at).toLocaleDateString("ar-EG", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "—"}
                          </span>
                        </div>
                      </td>

                      {/* الإجراءات */}
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {/* زر تعديل */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(user)}
                            className="p-2 text-stone-600 hover:text-amber-700 hover:bg-amber-50 rounded-xl transition"
                            title="تعديل المستخدم"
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
                                ? "text-stone-300 cursor-not-allowed"
                                : "text-stone-600 hover:text-red-600 hover:bg-red-50"
                            }`}
                            title={
                              isMe
                                ? "لا يمكنك حذف حسابك الحالي"
                                : "حذف المستخدم"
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
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-stone-100 animate-in zoom-in-95 duration-200"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* رأس المودال */}
            <div className="p-6 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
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
                  {editingUser ? `تعديل المستخدم (${editingUser.username})` : "إضافة مستخدم جديد"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* نموذج البيانات */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* اسم المستخدم */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  اسم المستخدم (Username) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    placeholder="مثال: ahmed أو omar"
                    className="w-full border border-stone-200 rounded-xl pr-10 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <User
                    size={16}
                    className="absolute right-3.5 top-3.5 text-stone-400"
                  />
                </div>
                <span className="text-[11px] text-stone-400 mt-1 block">
                  الاسم الذي سيستخدمه في تسجيل الدخول وسيظهر في أعلى الصفحة
                </span>
              </div>

              {/* الصلاحية */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  الصلاحية / الرتبة
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
                >
                  <option value="admin">مدير النظام (كامل الصلاحيات)</option>
                  <option value="moderator">مشرف لوحة التحكم</option>
                </select>
              </div>

              {/* كلمة المرور */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  {editingUser
                    ? "كلمة المرور الجديدة (اتركها فارغة إذا لم ترد تغييرها)"
                    : "كلمة المرور *"}
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="******"
                    className="w-full border border-stone-200 rounded-xl pr-10 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <Lock
                    size={16}
                    className="absolute right-3.5 top-3.5 text-stone-400"
                  />
                </div>
              </div>

              {/* تأكيد كلمة المرور */}
              {formData.password && (
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    تأكيد كلمة المرور *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="******"
                      className="w-full border border-stone-200 rounded-xl pr-10 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                    <Lock
                      size={16}
                      className="absolute right-3.5 top-3.5 text-stone-400"
                    />
                  </div>
                </div>
              )}

              {/* الأزرار */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-sm font-bold transition"
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition"
                  style={{
                    backgroundColor: COFFEE.gold,
                    color: COFFEE.darkest,
                  }}
                >
                  {submitting
                    ? "جاري الحفظ..."
                    : editingUser
                    ? "حفظ التعديلات"
                    : "إنشاء المستخدم"}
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
