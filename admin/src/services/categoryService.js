import api from "./api";

const notifyCategoriesUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sakani:categories-updated", { detail }));
  }
};

export const getCategories = async () => {
    const response = await api.get("/categories");
    return response.data;
};

export const getCategory = async (id) => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
};

export const createCategory = async (data) => {
    const response = await api.post("/categories", data);
    notifyCategoriesUpdated({ action: "create", category: response.data });
    return response.data;
};

export const updateCategory = async (id, data) => {
    const response = await api.put(`/categories/${id}`, data);
    notifyCategoriesUpdated({ action: "update", id, category: response.data });
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await api.delete(`/categories/${id}`);
    notifyCategoriesUpdated({ action: "delete", id });
    return response.data;
};