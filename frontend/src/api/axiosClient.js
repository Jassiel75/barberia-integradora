import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('barberia_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/api/auth/login')) {
      localStorage.removeItem('barberia_token');
      localStorage.removeItem('barberia_user');
      window.dispatchEvent(new Event('barberia:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error, fallback = 'Ocurrio un error al procesar la solicitud.') {
  if (!navigator.onLine) {
    return 'Sin conexion a internet (Modo OFFLINE). Verifica tu red e intenta de nuevo.';
  }
  const data = error?.response?.data;
  if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
    const details = Object.values(data.fieldErrors).join(' | ');
    if (details) return details;
  }
  if (data?.message) return data.message;
  return fallback;
}

export default axiosClient;

