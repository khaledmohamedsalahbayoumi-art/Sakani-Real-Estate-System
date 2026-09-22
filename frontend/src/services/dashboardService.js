import api from "./api";

export const getDashboardData = async () => {
    const response = await api.get("/dashboard");
    return response.data;
};

export const getNotifications = async () => {
    const response = await api.get("/notifications");
    return response.data;
};