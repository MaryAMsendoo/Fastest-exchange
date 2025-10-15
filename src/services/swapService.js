// src/services/swapService.js
import api from './api';

export const swapService = {
  // Create a new swap transaction
  createSwap: (data) => api.post('/api/swap/', data),
  
  // Get swap transaction by ID
  getSwap: (id) => api.get(`/api/swap/${id}/`),
  
  // Get all swap transactions
  getSwaps: (params) => api.get('/api/swap/', { params }),
  
  // Update swap status
  updateSwapStatus: (id, data) => api.patch(`/api/swap/${id}/status/`, data),
  
  // Verify swap manually (admin)
  verifySwap: (transactionId, data) => 
    api.post(`/api/verify/manual/${transactionId}/`, data)
};