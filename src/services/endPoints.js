/** @format */

// src/api/auth.js
import axios from "axios";
import api from "./api";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// const BASE_URL = 'http://server.fastest.exchange/api';

// AUTH ENDPOINTS
export const refreshToken = (refreshToken) => {
  return axios.post(`${BASE_URL}/token/refresh/`, { refresh: refreshToken });
};

export const verifyToken = (token) => {
  return axios.post(`${BASE_URL}/token/verify/`, { token });
};

export const blacklistToken = (refreshToken) => {
  return axios.post(`${BASE_URL}/token/blacklist/`, { refresh: refreshToken });
};

export const emailCheck = (emailCheck) => {
  return axios.post(`${BASE_URL}/auth/verify-email/`, { email: emailCheck });
};

// USER ENDPOINTS

// EXCHANGE ENDPOINTS
export const getExchangeRates = (params = {}) =>
  axios.get(`${BASE_URL}/api/exchange-rates/latest`, { params });

// TRANSACTION ENDPOINTS

export const getTransactions = (params = {}) =>
  api.get('/api/transactions/', { params });

export const createTransaction = (transactionPayload) =>
  api.post('/transactions/create/', transactionPayload);



// Add other endpoints as needed
export const signUp = (email) => {
  return api.post('/auth/signup', { email });
};

export const resendMail = (email) => {
  return api.post('/auth/resend-mail', { email });
};