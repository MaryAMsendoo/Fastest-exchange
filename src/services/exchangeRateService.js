// src/services/exchangeRateService.js
import api from './api';

export const exchangeRateService = {
  // Admin endpoints
  getAdminRates: () => api.get('/api/admin/exchange-rates/list/'),
  updateRate: (data) => api.post('/api/admin/exchange-rates/update/', data),
  refreshRates: () => api.post('/api/admin/exchange-rates/refresh/'),
  getRateHistory: (params) => api.get('/api/admin/exchange-rates/history/', { params }),
  getRateConfig: () => api.get('/api/admin/exchange-rates/config/'),
  
  // Public endpoints
  getCurrentRate: (params) => api.get('/api/exchange-rates/get/', { params }),
  convertCurrency: (params) => api.get('/api/exchange-rates/convert/', { params }),
  getCurrencyPairs: () => api.get('/api/exchange-rates/pairs/'),
};