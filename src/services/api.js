import axios from "axios";
import { toast } from "react-toastify";
import { refreshToken } from "./endPoints";


// Create Axios instance with base URL, timeout, and cookie support
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // ensures cookies are sent with requests
   maxRedirects: 0,
});

let isRefreshing = false;
let failedQueue = [];

const ACCESS_TOKEN_KEY = "fastest_exchange_access_token";

const isBrowser = () => typeof window !== "undefined";

const getStoredToken = () => {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch (error) {
    console.warn("Unable to access localStorage for token retrieval", error);
    return null;
  }
};

const persistToken = (token) => {
  if (!isBrowser()) return;
  try {
    if (token) {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  } catch (error) {
    console.warn("Unable to persist access token", error);
  }
};

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Token Manager (Memory Storage Only) 
export const TokenManager = {
  accessToken: getStoredToken(),

  getAccessToken: () => {
    if (!TokenManager.accessToken) {
      TokenManager.accessToken = getStoredToken();
    }
    return TokenManager.accessToken;
  },

  setAccessToken: (accessToken) => {
    TokenManager.accessToken = accessToken;
    persistToken(accessToken);
  },

  // Added removeToken method and kept clear for backward compatibility
  removeToken: () => {
    TokenManager.accessToken = null;
    persistToken(null);
  },

  clear: () => {
    TokenManager.accessToken = null;
    persistToken(null);
  },
};

const initialToken = TokenManager.getAccessToken();
if (initialToken) {
  api.defaults.headers.Authorization = `Bearer ${initialToken}`;
}

// Helper function to check if token is expired
const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
};

// request interceptor
api.interceptors.request.use(
  (config) => {
    const token = TokenManager.getAccessToken();
    
    if (token) {
      // Only add token if it exists - let the response interceptor handle expiration
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    toast.error("Request failed to start.");
    return Promise.reject(error);
  }
);

// Response Interceptor 
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        // refreshToken should handle sending cookies
        const res = await refreshToken();

        const newAccess = res.data.access;
        console.log("Token refreshed", newAccess);
        TokenManager.setAccessToken(newAccess);

        api.defaults.headers.Authorization = `Bearer ${newAccess}`;
        processQueue(null, newAccess);

        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        TokenManager.clear();
        toast.error("Session expired. Please log in again.");
        window.location.href = "/login";
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    const status = error.response?.status;
    if (status === 400) {
      return Promise.reject(error);
    }

    const message = error.response?.data?.message || "Something went wrong";

    switch (status) {
      case 403:
        toast.error("Access denied. You are not authorized.");
        break;
      case 404:
        toast.error("Requested resource not found.");
        break;
      case 500:
        toast.error("Server error. Please try again later.");
        break;
      default:
        if (status && status >= 400 && status !== 400) {
          toast.error(message);
        }
    }

    return Promise.reject(error);
  }
);

export default api;