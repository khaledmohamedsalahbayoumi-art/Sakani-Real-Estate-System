import api from "./api";

/** Read-only property calls for the public site. Editing lives in the admin app. */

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
