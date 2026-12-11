import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://nutrify-1-nykf.onrender.com';
const TOKEN_KEY = 'nutrify_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every outgoing request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Centralized response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message = error?.response?.data?.Message || error?.response?.data;

    // Backend authMiddleware returns 404 with {"Message":"Unauthorized User"} on invalid/missing token
    const isAuthFailure =
      (status === 404 && message === 'Unauthorized User') ||
      (status === 401 && message !== 'Only Admins are allowed');

    if (isAuthFailure) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('nutrify_user_meta');
      if (
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/register' &&
        window.location.pathname !== '/'
      ) {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (!error.response) {
    return 'Unable to reach the server. Please check your connection and backend status.';
  }
  const { status, data } = error.response;
  if (status === 429) {
    return typeof data === 'string'
      ? data
      : data?.Message || 'Too many requests. Please wait 5 minutes and try again.';
  }
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (data?.Message) {
    return data.Message;
  }
  if (data?.message) {
    return data.message;
  }
  return fallback;
}

export { API_BASE_URL, TOKEN_KEY };
export default api;
