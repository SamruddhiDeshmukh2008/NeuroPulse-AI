import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isCredentialSubmission = url.endsWith('/api/auth/login') || url.endsWith('/api/auth/register');
    if (error.response?.status === 401 && !isCredentialSubmission) {
      window.dispatchEvent(new Event('neuropulse:session-expired'));
    }
    return Promise.reject(error);
  }
);

export default client;
