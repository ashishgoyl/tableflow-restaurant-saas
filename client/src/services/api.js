import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5001/api' : '/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Auto attach JWT token and tenant context from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const rawUser = localStorage.getItem('user');
  if (rawUser) {
    try {
      const u = JSON.parse(rawUser);
      if (u.restaurantId) {
        config.headers['x-tenant-id'] = u.restaurantId;
      }
    } catch (e) {}
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle auth expiration
api.interceptors.response.use((response) => {
  return response;
}, (error) => {
  if (error.response && error.response.status === 401) {
    // Only clear if on admin/staff/super-admin routes
    if (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/staff') || window.location.pathname.startsWith('/super-admin')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
  return Promise.reject(error);
});

export default api;
export { API_BASE_URL };
