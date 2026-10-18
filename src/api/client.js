import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor – attach JWT token
client.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('neuropulse_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn('Could not read token from localStorage:', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor – handle 401
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      try {
        localStorage.removeItem('neuropulse_token');
        localStorage.removeItem('neuropulse_user');
      } catch (err) {
        console.warn('Could not clear localStorage:', err);
      }
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default client;
