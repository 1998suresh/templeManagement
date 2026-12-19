import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1', timeout: 15000, withCredentials: true });
api.interceptors.request.use((config) => {
  // Access tokens should be supplied by the auth/session layer; do not persist long-lived tokens in localStorage.
  const token = sessionStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
