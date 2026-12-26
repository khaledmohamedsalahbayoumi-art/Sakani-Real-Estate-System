import api from "./api";

const notifySettingsUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sakani:settings-updated", { detail }));
  }
};

export const getSiteSettings = async () => {
  const response = await api.get("/settings");
  return response.data;
};

export const updateSiteSettings = async (data) => {
  const response = await api.put("/settings/1", data);
  notifySettingsUpdated(response.data?.data || response.data);
  return response.data;
};

export const updateAdminCredentials = async (data) => {
  const response = await api.put("/admin/credentials", data);
  return response.data;
};