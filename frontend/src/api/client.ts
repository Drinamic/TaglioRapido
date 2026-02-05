import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL as string) || '/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor per aggiungere JWT token alle richieste
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('barber_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor per gestire errori 401 (non autorizzato)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('barber_token');
      localStorage.removeItem('barber_user');
      window.location.href = '/barber/login';
    }
    return Promise.reject(error);
  }
);