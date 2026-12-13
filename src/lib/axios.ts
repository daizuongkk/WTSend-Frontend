// src/api/axios.ts
import { useAuthStore } from "@/stores/useAuthStore";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 600000,
});

api.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  const isAuthRequest = config.url?.includes("/auth/");

  if (!accessToken || isAuthRequest) {
    config.headers.delete("Authorization");
    return config;
  }

  config.headers.set("Authorization", `Bearer ${accessToken}`);
  return config;
});

/** The refresh currently in flight, if there is one. */
let inFlightRefresh: Promise<string> | null = null;

/**
 * Rotates the session, at most once at a time for the whole app.
 *
 * Every caller that needs a fresh access token comes through here: `initAuth`
 * on load, this interceptor on a 401, the socket store on a reconnect. They
 * each used to ask independently, and the refresh token rotates, so two of
 * them in flight together presented the same cookie twice. The server cannot
 * tell that from a stolen token — it revoked the whole token family, including
 * the successor it had just issued — so one page load logged the user out for
 * good, and React's double-invoked effects in development made that every
 * single load.
 *
 * The shared promise also replaces the queue of requests that used to wait on
 * a refresh: awaiting it *is* the queue.
 */
export function refreshAccessToken(): Promise<string> {
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = api
    // Deliberately not authService.refresh(): that module imports this one, so
    // calling it from here would make the two circular. It is one request, and
    // a cycle costs more than the duplication saves.
    .post("/auth/refresh", {}, { withCredentials: true })
    .then((res) => {
      const accessToken: string = res.data.accessToken;
      useAuthStore.getState().setAccessToken(accessToken);
      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
      return accessToken;
    })
    .finally(() => {
      inFlightRefresh = null;
    });

  return inFlightRefresh;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Không phải 401, hoặc request này đã thử lại rồi, thì bỏ qua
    if (error.response?.status !== 401 || originalRequest._retry) {
      throw error;
    }

    // A 401 from one of these is the session itself failing, so there is
    // nothing to retry it with.
    if (
      originalRequest.url.includes("/auth/refresh") ||
      originalRequest.url.includes("/auth/login") ||
      originalRequest.url.includes("/auth/register")
    ) {
      useAuthStore.getState().clearState();
      throw error;
    }

    // Marked before the replay: without it a request that 401s again re-enters
    // this interceptor as a first-time failure and asks for another refresh, so
    // one dead token could set off a chain of them.
    originalRequest._retry = true;

    try {
      const accessToken = await refreshAccessToken();
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      useAuthStore.getState().clearState();
      console.log(refreshError);
      throw refreshError;
    }
  },
);

export default api;
