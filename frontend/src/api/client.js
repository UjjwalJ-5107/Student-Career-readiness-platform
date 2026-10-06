import axios from 'axios';

// Base Axios client with baseURL defaulting to relative /api (handled by Vite proxy in dev)
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach JWT Bearer Token if present
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('student_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Intercept 401 Unauthorized & clear expired sessions
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAuthPath = error.config.url?.includes('/api/auth');
      if (!isAuthPath) {
        console.warn('Session expired or unauthorized. Clearing stored credentials.');
        localStorage.removeItem('student_auth_token');
        localStorage.removeItem('student_auth_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default client;
