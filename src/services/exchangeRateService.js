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
  
  // New utility methods
  formatAmount: (amount, currency) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  },
  
  getSupportedCurrencies: async () => {
    try {
      const response = await api.get('/api/exchange-rates/pairs/');
      const pairs = response.data;
      
      // Extract unique currencies from pairs
      const currencies = new Set();
      pairs.forEach(pair => {
        currencies.add(pair.currency_from);
        currencies.add(pair.currency_to);
      });
      
      return Array.from(currencies);
    } catch (error) {
      console.error('Error fetching supported currencies:', error);
      return ['USD', 'UGX', 'NGN']; // Fallback currencies
    }
  }
};