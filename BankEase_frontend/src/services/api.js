import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getStoredToken() {
  return (
    localStorage.getItem("bankease_token") ||
    sessionStorage.getItem("bankease_token")
  );
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/login") ||
      requestUrl.includes("/register") ||
      requestUrl.includes("/forgot-password");

    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem("bankease_token");
      localStorage.removeItem("bankease_user");
      sessionStorage.removeItem("bankease_token");
      sessionStorage.removeItem("bankease_user");
      window.dispatchEvent(new Event("bankease:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = "Something went wrong.") {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export default api;
