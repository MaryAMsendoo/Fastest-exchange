// src/services/api.js
import axios from 'axios';
import { toast } from 'react-toastify';
import { refreshToken } from './endPoints'; // Import helper to refresh tokens

// Create Axios instance with base URL and timeout
const api = axios.create({
  baseURL: 'http://192.168.68.70:8000',
  timeout: 10000,
});

let isRefreshing = false; // Track if a refresh is already in progress
let failedQueue = [];     // Hold requests that fail while refreshing token

// Process the queued failed requests once refresh is done
const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);  // Reject request if refresh failed
    } else {
      prom.resolve(token); // Retry request with new token
    }
  });
  failedQueue = []; // Clear the queue
};

// Attach access token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Add token to request header
    }
    return config;
  },
  (error) => {
    toast.error('Request failed to start.'); // Handle request error
    return Promise.reject(error);
  }
);


// In-memory token cache
let accessTokenCache = localStorage.getItem('authToken') || null;
let refreshTokenCache = localStorage.getItem('refreshToken') || null;

// Token cache manager
const TokenCache = {
  getAccessToken: () => accessTokenCache,
  getRefreshToken: () => refreshTokenCache,
  setAccessToken: (token) => {
    accessTokenCache = token;
    localStorage.setItem('authToken', token);
  },
  setRefreshToken: (token) => {
    refreshTokenCache = token;
    localStorage.setItem('refreshToken', token);
  },
  clear: () => {
    accessTokenCache = null;
    refreshTokenCache = null;
    localStorage.clear();
  },
};






//  SECURE TOKEN STORAGE 
// This is a more secure version of token storage to protect against XSS attacks
// It keeps tokens in memory (RAM), and backs them up in sessionStorage,
// which disappears when the browser tab is closed.

let secureAccessToken = null;       // Memory-only access token
let secureRefreshToken = null;      // Memory-only refresh token

const SecureTokenCache = {
  // Get access token from memory
  getAccessToken: () => secureAccessToken,

  // Get refresh token from memory
  getRefreshToken: () => secureRefreshToken,

  // Save tokens to memory and sessionStorage (backup)
  setAccessToken: (token) => {
    secureAccessToken = token;
    sessionStorage.setItem('authToken', token); // Backup in sessionStorage
  },
  setRefreshToken: (token) => {
    secureRefreshToken = token;
    sessionStorage.setItem('refreshToken', token); // Backup in sessionStorage
  },

  // Load tokens from sessionStorage into memory (e.g. after page reload)
  loadFromSession: () => {
    secureAccessToken = sessionStorage.getItem('authToken');
    secureRefreshToken = sessionStorage.getItem('refreshToken');
  },

  // Clear tokens from both memory and sessionStorage
  clear: () => {
    secureAccessToken = null;
    secureRefreshToken = null;
    sessionStorage.clear();
  },
};

// You can call SecureTokenCache.loadFromSession() once during app start
// to recover tokens into memory without reading them directly from storage later
// Example use: SecureTokenCache.loadFromSession();
// Then use: SecureTokenCache.getAccessToken() in your requests if you integrate it

// END OF SECURE TOKEN STORAGE  


// Response interceptor: handle errors + refresh tokens if needed
api.interceptors.response.use(
  (response) => response, // If response is fine, return it
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 (unauthorized) and attempt token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Prevent infinite loop

      // If refresh is already happening, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`; // Retry with new token
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;
      const refresh = localStorage.getItem('refreshToken');

      try {
        const res = await refreshToken(refresh); // Call refresh endpoint
        const newAccess = res.data.access;

        localStorage.setItem('authToken', newAccess); // Save new access token
        api.defaults.headers.Authorization = `Bearer ${newAccess}`;
        processQueue(null, newAccess); // Retry all queued requests
        return api(originalRequest);   // Retry the one that triggered refresh
      } catch (err) {
        processQueue(err, null);      // Refresh failed, reject queued requests
        localStorage.clear();         // Logout user
        toast.error('Session expired. Please log in again.');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false; // Reset refresh state
      }
    }

    // Handle other error status codes with messages
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Something went wrong';

    switch (status) {
      case 400:
        toast.error(message || 'Bad request.');
        break;
      case 403:
        toast.error('Access denied. You are not authorized.');
        break;
      case 404:
        toast.error('Requested resource not found.');
        break;
      case 500:
        toast.error('Server error. Please try again later.');
        break;
      default:
        toast.error(message);
    }

    return Promise.reject(error); // Final rejection
  }
);

export default api;
