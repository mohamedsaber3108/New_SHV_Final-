/**
 * Axios instance pre-configured for the Django backend.
 * - Attaches Authorization: Bearer <access_token> on every request
 * - Auto-refreshes expired access tokens using the refresh token
 * - Clears tokens and redirects to /login on 401 after refresh failure
 */
import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";

const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  "http://localhost:8000/api/v1";

// ── Token helpers ─────────────────────────────────────────────────────────────

export const TokenStorage = {
  getAccess: () => localStorage.getItem("access_token"),
  getRefresh: () => localStorage.getItem("refresh_token"),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
  },
  clear: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },
};

// ── Axios instance ─────────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = TokenStorage.getAccess();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh expired access tokens automatically
let refreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !original._retry) {
      const refreshToken = TokenStorage.getRefresh();
      if (!refreshToken) {
        TokenStorage.clear();
        window.location.href = "/login";
        return Promise.reject(error);
      }

      if (refreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve) => {
          refreshQueue.push((newToken: string) => {
            original.headers = { ...original.headers, Authorization: `Bearer ${newToken}` };
            resolve(api(original));
          });
        });
      }

      original._retry = true;
      refreshing = true;

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });
        // Response is wrapped: { success, data: { access, refresh }, message, errors }
        const payload = data.data ?? data;
        const newAccess: string = payload.access;
        const newRefresh: string = payload.refresh ?? refreshToken;
        TokenStorage.setTokens(newAccess, newRefresh);
        refreshQueue.forEach((cb) => cb(newAccess));
        refreshQueue = [];
        original.headers = { ...original.headers, Authorization: `Bearer ${newAccess}` };
        return api(original);
      } catch {
        TokenStorage.clear();
        refreshQueue = [];
        window.location.href = "/login";
        return Promise.reject(error);
      } finally {
        refreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ── Typed API functions ───────────────────────────────────────────────────────

export interface ApiUser {
  uuid: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  status: string;
  avatar_url: string | null;
  linkedin_url: string;
  notif_email: boolean;
  notif_updates: boolean;
  notif_events: boolean;
  created_at: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
  errors: unknown;
}

// Auth
export const authApi = {
  register: (email: string, password: string, full_name: string) =>
    api.post<ApiEnvelope<{ access: string; refresh: string; user: ApiUser }>>(
      "/auth/register/",
      { email, password, full_name }
    ),

  login: (email: string, password: string) =>
    api.post<ApiEnvelope<{ access: string; refresh: string; user: ApiUser }>>(
      "/auth/login/",
      { email, password }
    ),

  logout: (refresh: string) =>
    api.post("/auth/logout/", { refresh }),

  refreshToken: (refresh: string) =>
    api.post<{ access: string; refresh: string }>("/auth/token/refresh/", { refresh }),

  resetPasswordRequest: (email: string) =>
    api.post("/auth/password/reset/", { email }),

  resetPasswordConfirm: (uid: string, token: string, new_password: string) =>
    api.post("/auth/password/reset/confirm/", { uid, token, new_password }),
};

// User
export const userApi = {
  getMe: () =>
    api.get<ApiEnvelope<ApiUser>>("/users/me/"),

  updateMe: (data: Partial<ApiUser>) =>
    api.patch<ApiEnvelope<ApiUser>>("/users/me/", data),

  deleteMe: () =>
    api.delete<ApiEnvelope<null>>("/users/me/"),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.post<ApiEnvelope<ApiUser>>("/users/me/avatar/", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  changePassword: (current_password: string, new_password: string) =>
    api.post<ApiEnvelope<null>>("/users/me/change-password/", {
      current_password,
      new_password,
    }),
};

// Applications
export const applicationApi = {
  submit: (data: Record<string, unknown>) =>
    api.post<ApiEnvelope<Record<string, unknown>>>("/applications/", data),

  getMine: () =>
    api.get<ApiEnvelope<Record<string, unknown>>>("/applications/mine/"),
};

// Events
export const eventsApi = {
  list: (page = 1) =>
    api.get<ApiEnvelope<{ results: unknown[]; count: number }>>("/events/", {
      params: { page },
    }),
};

// Startup dashboard (phase 2, behind VITE_FEATURE_DASHBOARD_V2)
export interface StartupDashboard {
  application: { startup_name: string; status: string; track: string };
  cohort: {
    id: string; name: string; theme: string; status: "open" | "upcoming" | "past";
    applications_open: boolean; dates_tba: boolean; starts_on: string | null; apply_close: string | null;
  } | null;
  programs: { id: string; name: string; vendor: string; activated_on: string | null; converted_on: string | null; status: "pending" | "activated" | "converted" }[];
  milestones: { title: string; status: "todo" | "in_progress" | "done"; due_on: string | null; done_on: string | null }[];
}

export const dashboardApi = {
  startup: () => api.get<ApiEnvelope<StartupDashboard | null>>("/dashboard/startup/"),
};
