import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
const AUTH_ENDPOINTS = ["/auth/login", "/auth/register", "/auth/refresh"];

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

let accessToken = null;

function isAuthRequest(url = "") {
  return AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((config) => {
  const nextConfig = { ...config, headers: { ...(config.headers || {}) } };
  if (accessToken) {
    nextConfig.headers.Authorization = `Bearer ${accessToken}`;
  }
  return nextConfig;
});

let isRefreshing = false;
let refreshSubscribers = [];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const requestUrl = String(originalRequest.url || "");

    if (originalRequest.skipAuthRefresh || isAuthRequest(requestUrl)) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      originalRequest.headers = { ...(originalRequest.headers || {}) };

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, null, {
            withCredentials: true,
          });

          accessToken = data.accessToken;
          isRefreshing = false;
          refreshSubscribers.forEach((callback) => callback(data.accessToken));
          refreshSubscribers = [];

          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(originalRequest);
        } catch {
          isRefreshing = false;
          accessToken = null;
          refreshSubscribers = [];
          window.dispatchEvent(new Event("auth:logout"));
          return Promise.reject(error);
        }
      }

      return new Promise((resolve) => {
        refreshSubscribers.push((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(api(originalRequest));
        });
      });
    }

    return Promise.reject(error);
  }
);

export default api;
