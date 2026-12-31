import api from "./api";

/** @returns {Promise<{ data: object[], current_page: number, last_page: number, total: number }>} */
export const getActivityLogs = async (filters) => {
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ""));
  return (await api.get("/activity-logs", { params })).data;
};
