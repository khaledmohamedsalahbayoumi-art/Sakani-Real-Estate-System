import { useState } from "react";
import { User, Lock } from "lucide-react";
import { COFFEE, MIN_PASSWORD_LENGTH } from "../../constants/constants";
import Swal from "sweetalert2";
import { updateAdminCredentials } from "../../services/settingsService";
import { t } from "../../i18n";
import PasswordInput from "../PasswordInput";
function AdminSettings() {
  const [name, setName] = useState(() => {
    try {
      const cached = sessionStorage.getItem("admin");
      return cached ? JSON.parse(cached).username || "" : "";
    } catch {
      return "";
    }
  });
 
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (password !== confirmPassword) {
    Swal.fire({
      icon: "error",
      title: t("خطأ"),
      text: t("كلمتا المرور غير متطابقتين."),
    });
    return;
  }

  if (password && password.length < MIN_PASSWORD_LENGTH) {
    Swal.fire({
      icon: "error",
      title: t("خطأ"),
      text: t("كلمة المرور يجب ألا تقل عن 6 أحرف"),
    });
    return;
  }

  try {
    await updateAdminCredentials({
      username: name,
      current_password: currentPassword,
      password,
      password_confirmation: confirmPassword,
    });

    try {
      const cached = sessionStorage.getItem("admin");
      const current = cached ? JSON.parse(cached) : {};
      const updated = { ...current, username: name };
      sessionStorage.setItem("admin", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("sakani:user-updated", { detail: updated }));
    } catch {
      // sessionStorage can be unavailable (private mode); the save itself already succeeded
    }

    Swal.fire({
      icon: "success",
      title: t("تم الحفظ"),
      text: t("تم تحديث بيانات المستخدم بنجاح."),
      confirmButtonColor: COFFEE.gold,
    });

    setCurrentPassword("");
    setPassword("");
    setConfirmPassword("");
  } catch (error) {
    console.error(error);

    Swal.fire({
      icon: "error",
      title: t("حدث خطأ"),
      text:
        error.response?.data?.message ||
        t("تعذر تحديث البيانات."),
    });
  }
};

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 mb-8">

      <h2
        className="text-2xl font-bold mb-8"
        style={{ color: COFFEE.dark }}
      >
        {t("بيانات الأدمن")}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        <div>
          <label className="flex items-center gap-2 mb-2 font-semibold">
            <User size={18} />
            {t("اسم الأدمن")}
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("اسم الأدمن")}
            className="w-full border rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-teal-200"
          />
        </div>


       

        <div>
          <label htmlFor="admin-current-password" className="flex items-center gap-2 mb-2 font-semibold">
            <Lock size={18} />
            {t("كلمة المرور الحالية")}
          </label>

          <PasswordInput
            id="admin-current-password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="********"
            className="w-full border rounded-xl ps-5 pe-12 py-4 outline-none focus:ring-2 focus:ring-teal-200"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold">
              <Lock size={18} />
              {t("كلمة المرور الجديدة (اتركها فارغة إذا لم ترد تغييرها)")}
            </label>

            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              className="w-full border rounded-xl ps-5 pe-12 py-4 outline-none focus:ring-2 focus:ring-teal-200"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 mb-2 font-semibold">
              <Lock size={18} />
              {t("تأكيد كلمة المرور")}
            </label>

            <PasswordInput
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              placeholder="********"
              className="w-full border rounded-xl ps-5 pe-12 py-4 outline-none focus:ring-2 focus:ring-teal-200"
            />
          </div>

        </div>

        <div className="flex justify-end">

          <button
            type="submit"
            className="px-8 py-3 rounded-xl font-bold"
            style={{
              backgroundColor: COFFEE.gold,
              color: COFFEE.onAccent,
            }}
          >
            {t("حفظ بيانات الأدمن")}
          </button>

        </div>

      </form>

    </div>
  );
}

export default AdminSettings;