import api from "./axios";

// Get stats for dashboard
export const getDashboardStats = () => api.get("/api/dashboard/stats");

// Optionally, fetch recent activity
export const getRecentActivity = () => api.get("/api/dashboard/recent");
