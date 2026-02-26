import axios from "axios";

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL =
  typeof rawApiBaseUrl === "string" && rawApiBaseUrl.trim()
    ? rawApiBaseUrl.trim().replace(/\/+$/, "")
    : "http://localhost:5000/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let accessToken = null;
let accessTokenListener = null;
let isRefreshing = false;
let queuedRequests = [];

const processQueue = (error, token = null) => {
  queuedRequests.forEach((request) => {
    if (error) {
      request.reject(error);
    } else {
      request.resolve(token);
    }
  });
  queuedRequests = [];
};

const isAuthRoute = (url = "") =>
  url.includes("/auth/login") || url.includes("/auth/register") || url.includes("/auth/refresh");

export const setAccessToken = (token) => {
  accessToken = token || null;
  if (typeof accessTokenListener === "function") {
    accessTokenListener(accessToken);
  }
};

export const onAccessTokenChange = (listener) => {
  accessTokenListener = listener;
};

axiosClient.interceptors.request.use(
  (config) => {
    const nextConfig = { ...config };
    if (accessToken) {
      nextConfig.headers = nextConfig.headers || {};
      nextConfig.headers.Authorization = `Bearer ${accessToken}`;
    }
    return nextConfig;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isUnauthorized = error.response?.status === 401;
    const skipRefresh = originalRequest?.skipAuthRefresh || isAuthRoute(originalRequest?.url);

    if (!isUnauthorized || skipRefresh || originalRequest?._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queuedRequests.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosClient(originalRequest);
        })
        .catch((queueError) => Promise.reject(queueError));
    }

    isRefreshing = true;
    try {
      const refreshResponse = await refreshClient.post(
        "/auth/refresh",
        {},
        { skipAuthRefresh: true }
      );
      const newToken = refreshResponse?.data?.data?.accessToken;

      if (!newToken) {
        throw new Error("Failed to refresh access token");
      }

      setAccessToken(newToken);
      processQueue(null, newToken);

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return axiosClient(originalRequest);
    } catch (refreshError) {
      setAccessToken(null);
      processQueue(refreshError, null);
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosClient;

/*
FILE EXPLANATION
- Axios client injects access token and auto-refreshes once on 401 errors.
- Uses request queue so parallel 401 calls wait for one refresh request.
- Common mistake: infinite refresh loops; prevented via `_retry` and `skipAuthRefresh`.

INTERVIEW PERSPECTIVE
Q1: Why separate `refreshClient` from `axiosClient`?
A1: To avoid interceptor recursion during refresh endpoint calls.
Q2: Why queue failed requests?
A2: Prevents many simultaneous refresh calls when multiple requests fail together.
*/
