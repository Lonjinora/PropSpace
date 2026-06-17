import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_KEY = 'propspace_token';

export const api = axios.create({ baseURL });

// Outbound interceptor: attach the auth token to every request centrally.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Inbound interceptor: normalize errors and handle expired/invalid sessions.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const apiError = error.response?.data?.error;

    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      // Token rejected by the server: clear it and bounce to login.
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== '/login') {
        window.location.assign('/login?expired=1');
      }
    }

    return Promise.reject({
      status,
      message: apiError?.message || error.message || 'Something went wrong',
      details: apiError?.details,
    });
  }
);
