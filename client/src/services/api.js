import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE ? `${API_BASE}/api` : '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('insightflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const hasConfiguredBackend = () => Boolean(API_BASE);

export const checkBackendHealth = async () => {
  if (!API_BASE) return false;
  try {
    const res = await api.get('/health', { timeout: 3500 });
    return res.data?.status === 'ok';
  } catch {
    return false;
  }
};

export default api;
