/** @format */

// src/api/auth.js
import axios from "axios";
import api from "./api";

const BASE_URL = "http://192.168.68.70:8000";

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
  axios.get(`${BASE_URL}/api/transactions`, { params });
