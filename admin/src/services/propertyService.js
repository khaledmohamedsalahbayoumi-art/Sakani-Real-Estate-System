import api from "./api";

const notifyPropertiesUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sakani:properties-updated", { detail }));
  }
};

export const getProperties = async () => {
  const response = await api.get("/properties");
  return response.data;
};

/**
 * Server-side search. Returns a Laravel paginator:
 * { data, current_page, last_page, total, per_page }.
 * Empty values are dropped so they don't reach the API as filters.
 */
export const searchProperties = async (params = {}) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
  );
  const response = await api.get("/properties", { params: { per_page: 12, ...clean } });
  return response.data;
};

export const getProperty = async (id) => {
  const response = await api.get(`/properties/${id}`);
  return response.data;
};

export const recordPropertyView = async (id) => {
  const response = await api.post(`/properties/${id}/view`);
  return response.data;
};

export const getPropertiesByCategory = async (category) => {
  const response = await api.get(`/properties/category/${category}`);
  return response.data;
};

export const createProperty = async (data) => {
  const response = await api.post("/properties", data);
  notifyPropertiesUpdated({ action: "create", property: response.data });
  return response.data;
};

export const updateProperty = async (id, data) => {
  const response = await api.put(`/properties/${id}`, data);
  notifyPropertiesUpdated({ action: "update", id, property: response.data });
  return response.data;
};

export const deleteProperty = async (id) => {
  const response = await api.delete(`/properties/${id}`);
  notifyPropertiesUpdated({ action: "delete", id });
  return response.data;
};

export const changePropertyStatus = async (id, status) => {
  const response = await api.put(`/properties/${id}`, { status });
  notifyPropertiesUpdated({ action: "status_change", id, status });
  return response.data;
};