// services/api.js - Centralized API service using Axios
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth APIs ────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// ─── URL APIs ─────────────────────────────────────────────────────────────────
export const urlAPI = {
  createUrl: (data) => api.post('/url/create', data),
  getAllUrls: (params) => api.get('/url/all', { params }),
  updateUrl: (id, data) => api.put(`/url/${id}`, data),
  deleteUrl: (id) => api.delete(`/url/${id}`),
  bulkCreate: (urls) => api.post('/url/bulk', { urls }),
};

// ─── Analytics APIs ──────────────────────────────────────────────────────────
export const analyticsAPI = {
  getAnalytics: (id) => api.get(`/analytics/${id}`),
  getTrends: (id) => api.get(`/analytics/trends/${id}`),
  getOverview: () => api.get('/analytics/overview'),
};

export default api;
