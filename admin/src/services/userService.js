import api from "./api";

export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

export const createUser = async (userData) => {
  const response = await api.post("/users", userData);
  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

export const deleteUser = async (id, currentPassword) => {
  const response = await api.delete(`/users/${id}`, {
    data: { current_password: currentPassword },
  });
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/user");
  return response.data;
};
