import axios from 'axios';
import { toast } from 'react-toastify';
import { refreshToken } from './endPoints';

// Create Axios instance with base URL and timeout
const api = axios.create({
  baseURL: 'http://192.168.68.68:8000/api',
  timeout: 10000,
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

// SINGLE SOURCE OF TRUTH FOR TOKEN STORAGE
export const TokenManager = {
  getAccessToken: () => {
    return localStorage.getItem('authToken');
  },
  
  getRefreshToken: () => {
    return localStorage.getItem('refreshToken');
  },
  
  setTokens: (accessToken, refreshToken) => {
    if (accessToken) {
      localStorage.setItem('authToken', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
  },
  
  clear: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
  },
  
  loadFromStorage: () => {
    // Tokens are automatically loaded from localStorage when accessed
    return {
      accessToken: localStorage.getItem('authToken'),
      refreshToken: localStorage.getItem('refreshToken')
    };
  }
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = TokenManager.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    toast.error('Request failed to start.');
    return Promise.reject(error);
  }
);

// Response interceptor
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
      const refreshTokenValue = TokenManager.getRefreshToken();

      if (!refreshTokenValue) {
        TokenManager.clear();
        toast.error('No refresh token available. Please log in again.');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const res = await refreshToken(refreshTokenValue);
        const newAccess = res.data.access;
        const newRefresh = res.data.refresh || refreshTokenValue;
        
        TokenManager.setTokens(newAccess, newRefresh);
        api.defaults.headers.Authorization = `Bearer ${newAccess}`;
        processQueue(null, newAccess);
        
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        TokenManager.clear();
        toast.error('Session expired. Please log in again.');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle other errors but skip 400 errors
    const status = error.response?.status;
    
    if (status === 400) {
      return Promise.reject(error);
    }

    const message = error.response?.data?.message || 'Something went wrong';

    switch (status) {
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
        if (status && status >= 400 && status !== 400) {
          toast.error(message);
        }
    }

    return Promise.reject(error);
  }
);

export default api;