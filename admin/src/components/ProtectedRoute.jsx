import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getUser } from "../services/authService";
import { CurrentUserContext } from "../hooks/useCurrentUser";
import { t } from "../i18n";

const DASHBOARD_ROLES = ["admin", "moderator"];

function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const account = await getUser();

        if (DASHBOARD_ROLES.includes(account.role)) {
          setUser(account);
        } else {
          sessionStorage.clear();
        }
      } catch {
        sessionStorage.clear();
      }

      setLoading(false);
    };

    checkAuth();

    const handleUserUpdated = (e) => e.detail && setUser(e.detail);
    window.addEventListener("sakani:user-updated", handleUserUpdated);
    return () => window.removeEventListener("sakani:user-updated", handleUserUpdated);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl">
        {t("جاري التحقق...")}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <CurrentUserContext.Provider value={user}>{children}</CurrentUserContext.Provider>;
}

export default ProtectedRoute;