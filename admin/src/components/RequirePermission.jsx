import { ShieldAlert } from "lucide-react";
import { isAdmin, useCan, useCurrentUser } from "../hooks/useCurrentUser";
import { t } from "../i18n";

/**
 * Show a page only to accounts that may use it.
 * @param {{ permission?: string, adminOnly?: boolean, children: import("react").ReactNode }} props
 */
function RequirePermission({ permission, adminOnly = false, children }) {
  const can = useCan();
  const user = useCurrentUser();
  const allowed = adminOnly ? isAdmin(user) : can(permission);

  if (allowed) return children;

  return (
    <div className="py-24 flex flex-col items-center text-center gap-3">
      <ShieldAlert size={48} className="text-teal-700" />
      <h1 className="text-2xl font-extrabold text-zinc-800">{t("الصفحة دي مش ضمن صلاحياتك")}</h1>
      <p className="text-zinc-500">{t("لو محتاجها، اطلب من مدير النظام يفعّلها لحسابك.")}</p>
    </div>
  );
}

export default RequirePermission;
