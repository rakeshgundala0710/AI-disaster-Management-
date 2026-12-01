import axios from 'axios';

// Base API URL can be pointed to a local Python FastAPI / Flask backend via .env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor for logging or auth tokens
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('aegis_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with graceful error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If backend isn't reachable (e.g. before Python ML server starts),
    // log structured warning and let caller fall back to local engine.
    console.warn('[AegisAI API Notice] Backend service offline or unreachable. Utilizing intelligent fallback engine.', error?.message);
    return Promise.reject(error);
  }
);

export default apiClient;

