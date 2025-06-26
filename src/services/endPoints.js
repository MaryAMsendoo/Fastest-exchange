// src/api/auth.js
import axios from 'axios';

const BASE_URL = 'http://192.168.68.70:8000';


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


// USER ENDPOINTS
