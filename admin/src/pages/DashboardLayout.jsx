import { useCallback, useEffect, useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import useIdleLogout from "../hooks/useIdleLogout";
function DashboardLayout() {
  useIdleLogout();
  // Only for screens below lg, where the menu is a drawer.
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && closeMenu();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, closeMenu]);

  const token = sessionStorage.getItem("token");

if (!token) {
  return <Navigate to="/login" replace />;
}
  return (
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: "#FAFAF9" }}
    >
      {menuOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={closeMenu} aria-hidden="true" />}
      <Sidebar open={menuOpen} onClose={closeMenu} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />

     <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
    <Outlet />
</main>
      </div>
    </div>
  );
}

export default DashboardLayout;