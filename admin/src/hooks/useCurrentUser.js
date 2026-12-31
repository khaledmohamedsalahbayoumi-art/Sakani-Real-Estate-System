import { createContext, useCallback, useContext } from "react";

/** The signed-in dashboard account, provided by ProtectedRoute. */
export const CurrentUserContext = createContext(null);

export const isAdmin = (user) => user?.role === "admin";

/** @returns {{ role: string, permissions: string[]|null }|null} */
export function useCurrentUser() {
  return useContext(CurrentUserContext);
}

/**
 * Only decides what to show: the server checks every request itself.
 * @returns {(permission?: string) => boolean} no permission given = always allowed
 */
export function useCan() {
  const user = useCurrentUser();
  return useCallback(
    (permission) => !permission || isAdmin(user) || (user?.permissions || []).includes(permission),
    [user]
  );
}
