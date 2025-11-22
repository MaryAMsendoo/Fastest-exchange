/** @format */

import axios from "axios";
import api from "./api";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "";
const sanitizedBaseUrl = rawBaseUrl.endsWith("/")
  ? rawBaseUrl.slice(0, -1)
  : rawBaseUrl;

// Dedicated client for endpoints that must work when the access token is expired
const unauthenticatedClient = axios.create({
  baseURL: sanitizedBaseUrl || undefined,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

// AUTH ENDPOINTS
export const refreshToken = (refreshToken) => {
  const payload = refreshToken ? { refresh: refreshToken } : {refresh: ''};
  return unauthenticatedClient.post("/auth/token/refresh", payload);
};

export const verifyToken = (token) => {
  return unauthenticatedClient.post("/auth/token/verify", { token });
};

export const blacklistToken = (refreshToken) => {
  const payload = refreshToken ? { refresh: refreshToken } : {};
  return unauthenticatedClient.post("/auth/token/blacklist", payload);
};

export const emailCheck = (emailCheck) => {
  return unauthenticatedClient.post("/auth/verify-email", { email: emailCheck });
};

// USER ENDPOINTS

// EXCHANGE ENDPOINTS
export const getExchangeRates = (params = {}) =>
  api.get("/api/exchange-rates/latest", { params });

// TRANSACTION ENDPOINTS

export const getTransactions = (params = {}) =>
  api.get("/api/transactions/", { params });

export const createTransaction = (transactionPayload) =>
  api.post("/api/transactions/create/", transactionPayload);



// Add other endpoints as needed
export const signUp = (email) => {
  return api.post("/auth/signup/", { email });
};

// PAYMENT METHODS
export const getPaymentMethods = (params = {}) => api.get('/api/payment-methods/', { params });

export const resendMail = (email) => {
  return api.post("/auth/resend-mail/", { email });
};