import axios from 'axios';
import { toast } from 'react-toastify';

// Create Axios instance
const api = axios.create({
  baseURL: 'https://api-url.com/api/v1', // Replace with real API base URL later
  timeout: 10000,
});

// Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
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

// Global error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If there's no response, it's a network/server issue
    if (!error.response) {
      toast.error('Network error. Please check your connection.');
      return Promise.reject(error);
    }

    const status = error.response.status;
    const message = error.response.data?.message || 'Something went wrong';

    // Handle specific error status codes
    switch (status) {
      case 400:
        toast.error(message || 'Bad request.');
        break;
      case 401:
        toast.error('Session expired. Please log in again.');
        localStorage.removeItem('authToken');
        window.location.href = '/login';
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

    return Promise.reject(error);
  }
);

export default api;
