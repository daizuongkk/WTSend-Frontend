// src/api/axios.ts
import { useAuthStore } from "@/stores/useAuthStore";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 600000,
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}> = [];

// Hàm để xử lý các request đang đợi token mới
const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken && !config.url?.includes("/auth/")) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Nếu lỗi không phải 401 hoặc request là login/refresh thì bỏ qua
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (
      originalRequest.url.includes("/auth/refresh") ||
      originalRequest.url.includes("/auth/login") ||
      originalRequest.url.includes("/auth/register")
    ) {
      useAuthStore.getState().clearState();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Đang có một request khác đi refresh token, request này phải đợi
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          // Marked before the replay. Without it, a queued request that 401s
          // again re-entered this interceptor as a first-time failure and
          // started another refresh -- so one dead token could set off a chain
          // of them.
          originalRequest._retry = true;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Deliberately not authService.refresh(): that module imports this one, so
      // calling it from here would make the two circular. It is one request, and
      // a cycle costs more than the duplication saves.
      const res = await api.post(
        "/auth/refresh",
        {},
        { withCredentials: true },
      );
      const newAccessToken = res.data.accessToken;

      // Lưu token mới vào Zustand
      useAuthStore.getState().setAccessToken(newAccessToken);

      // Cập nhật header mặc định
      api.defaults.headers.common["Authorization"] = `Bearer ${newAccessToken}`;
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      // Giải phóng hàng đợi
      processQueue(null, newAccessToken);

      // Thực hiện lại request ban đầu
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      useAuthStore.getState().clearState();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
