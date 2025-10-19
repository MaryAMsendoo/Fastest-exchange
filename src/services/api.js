import axios from "axios";
import { refreshToken } from "./endPoints";
import { toastError } from "./toastService";

// Create Axios instance with base URL, timeout, and cookie support
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // baseURL: 'http://server.fastest.exchange/api',
  timeout: 1000000,
  withCredentials: true, // ensures cookies are sent with requests
  maxRedirects: 0,
});

let isRefreshing = false;
let failedQueue = [];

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
export const TokenManager = (() => {
  const ACCESS_TOKEN_KEY = "api-accessToken";
  const EMAIL_KEY = "api-user-email";

  let accessToken = localStorage.getItem(ACCESS_TOKEN_KEY) || null;
  let userEmail = localStorage.getItem(EMAIL_KEY) || null;

  const getAccessToken = () => {
    console.log("Getting access token:", accessToken);
    return localStorage.getItem(ACCESS_TOKEN_KEY) || accessToken;
  };

  const setAccessToken = (newAccessToken) => {
    console.log("Setting access token:", newAccessToken);
    localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken);
    accessToken = newAccessToken;
  };

  const getUserEmail = () => {
    return localStorage.getItem(EMAIL_KEY) || userEmail;
  };

  const setUserEmail = (email) => {
    if (!email) return;
    localStorage.setItem(EMAIL_KEY, email);
    userEmail = email;
  };

  const removeUserEmail = () => {
    localStorage.removeItem(EMAIL_KEY);
    userEmail = null;
  };

  const removeToken = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    accessToken = null;
    removeUserEmail();
  };

  return {
    getAccessToken,
    setAccessToken,
    getUserEmail,
    setUserEmail,
    removeUserEmail,
    removeToken,
    clear: () => {
      removeToken();
    },
  };
})();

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

    console.log("Attaching token to request:", token);

    if (token) {
      // Only add token if it exists - let the response interceptor handle expiration
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    toastError('Request failed to start.');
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

        console.log("Token refreshed:", res.data);

        const newAccess = res.data.access;
        TokenManager.setAccessToken(newAccess);

        api.defaults.headers.common.Authorization = `Bearer ${newAccess}`;
        processQueue(null, newAccess);

        return api(originalRequest);
      } catch (err) {
        console.error("Refresh token failed:", err);
        processQueue(err, null);

        const errorData = err?.response?.data;
        const tokenInvalidDetail = errorData?.detail === "Given token not valid for any token type";
        const tokenInvalidCode = errorData?.code === "token_not_valid";
        const tokenInvalidMessages = Array.isArray(errorData?.messages) &&
          errorData.messages.some((messageObj) => messageObj?.message === "Token is invalid or expired");

        if (tokenInvalidDetail || tokenInvalidCode || tokenInvalidMessages) {
          TokenManager.clear();
          toastError('Session expired. Please log in again.');
          window.location.href = '/dashboard';
        }

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    const status = error.response?.status;

    const message = error.response?.data?.message || "Something went wrong";

    switch (status) {
      case 400:
        toastError(error.response?.data?.error || message);
        break;
      case 401:
        toastError(error.response?.data?.error || 'Unauthorized access. Please login.');
        break;
      case 402:
        toastError(error.response?.data?.error || 'Payment required. Please check your payment information.');
        break;
      case 403:
        toastError(error.response?.data?.error || 'You do not have permission to perform this action.');
        break;
      case 404:
        toastError(error.response?.data?.error || 'Requested resource not found.');
        break;
      case 429:
        toastError(error.response?.data?.error || 'Too many requests. Please slow down.');
        break;
      case 500:
        toastError(error.response?.data?.error || 'Server error. Please try again later.');
        break;
      default:
        // if (status && status >= 400 && status !== 400) {
        //   toastError(error.message || 'Server error. Please try again later.');
        // }
    }
    return Promise.reject(error);
  }
);

const withJsonHeader = (config = {}, data) => {
  // Keep multipart requests untouched while ensuring JSON payloads declare their media type
  if (data instanceof FormData) {
    return config;
  }

  return {
    ...config,
    headers: {
      "Content-Type": "application/json",
      ...config.headers,
    },
  };
};

export const post = (url, data, config) => api.post(url, data, withJsonHeader(config, data));

export const put = (url, data, config) => api.put(url, data, withJsonHeader(config, data));

export const patch = (url, data, config) => api.patch(url, data, withJsonHeader(config, data));

export default api;